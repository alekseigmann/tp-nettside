import { handleSupabaseError } from "@/server/errorHandlers";
import {
  baseProcedure,
  createTRPCRouter,
  protectedProcedure,
} from "../trpc/init";
import { TRPCError } from "@trpc/server";
import { z } from "zod";

export const studentsRouter = createTRPCRouter({
  getAll: baseProcedure.query(async ({ ctx }) => {
    const result = await ctx.supabase.from("Student").select();
    return result.data;
  }),

  checkExists: baseProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ ctx, input }) => {
      const { data, error } = await ctx.supabase
        .from("Student")
        .select("id")
        .eq("id", input.userId)
        .single();

      if (error && error.code !== "PGRST116") {
        // PGRST116 means no rows returned, which is expected if the student doesn't exist
        console.error("[TRPC] Error checking student existence:", error);
        return { exists: false, error: error.message };
      }

      return { exists: !!data, error: null };
    }),

  // New: search after students on email (autocomplete)
  searchByEmail: baseProcedure
    .input(z.object({ query: z.string() }))
    .query(async ({ ctx, input }) => {
      const { data, error } = await ctx.supabase
        .from("Student")
        .select("id, email")
        .ilike("email", `%${input.query}%`) // case-insensitive søk
        .limit(5);

      if (error) {
        console.error("[TRPC] Error searching students by email:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Kunne ikke søke etter studenter",
          cause: error,
        });
      }

      return data || [];
    }),


  getProfile: baseProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ ctx, input }) => {
      const { data, error } = await ctx.supabase
        .from("Student")
        .select("*")
        .eq("id", input.userId)
        .single();

      if (error) {
        console.error("[TRPC] Error fetching student profile:", error);
        throw new Error(`Failed to fetch profile: ${error.message}`);
      }

      return data;
    }),

  updateProfile: baseProcedure
    .input(
      z.object({
        userId: z.string(),
        firstname: z.string().optional(),
        surname: z.string().optional(),
        year: z.number().int().min(1).max(5).optional(),
        profilePictureUrl: z
          .string()
          .url()
          .optional()
          .or(z.string().length(0).optional()),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // If year is being updated, check the last change date
      if (input.year !== undefined) {
        const { data: currentStudent, error: fetchError } = await ctx.supabase
          .from("Student")
          .select("year, last_year_change")
          .eq("id", input.userId)
          .single();

        if (fetchError) {
          console.error("[TRPC] Error fetching student data:", fetchError);
          throw new Error(
            `Failed to fetch student data: ${fetchError.message}`
          );
        }

        if (currentStudent.last_year_change) {
          const lastChanged = new Date(currentStudent.last_year_change);
          const currentDate = new Date();
          const currentMonth = currentDate.getMonth();
          const lastChangedMonth = lastChanged.getMonth();

          // Check if both dates are in same semester period (Jan-Jun or Jul-Dec)
          const inSameSemester =
            ((currentMonth <= 5 && lastChangedMonth <= 5) || // Jan-Jun semester
              (currentMonth >= 6 && lastChangedMonth >= 6)) && // Jul-Dec semester
            currentDate.getFullYear() === lastChanged.getFullYear();

          if (inSameSemester) {
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: "Årstrinn kan kun endres en gang per semester",
            });
          }
        }
      }

      // Create an update object with only the fields that are provided
      const updateData: Record<string, any> = {};
      if (input.firstname !== undefined) updateData.firstname = input.firstname;
      if (input.surname !== undefined) updateData.surname = input.surname;
      if (input.year !== undefined) {
        updateData.year = input.year;
        updateData.last_year_change = new Date().toISOString();
      }
      if (
        input.profilePictureUrl !== undefined &&
        input.profilePictureUrl.length > 0
      )
        updateData.profile_image_url = input.profilePictureUrl;

      const { data, error } = await ctx.supabase
        .from("Student")
        .update(updateData)
        .eq("id", input.userId)
        .select()
        .single();

      if (error) {
        console.error("[TRPC] Error updating student profile:", error);
        throw new Error(`Failed to update profile: ${error.message}`);
      }

      return { success: true, data };
    }),

  getUploadUrl: baseProcedure
    .input(
      z.object({
        userId: z.string(),
        fileType: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Generate a unique file path for the user's profile picture
        const fileExtension = input.fileType.split("/")[1] || "jpg";
        const filePath = `profile-pictures/${input.userId}/${Date.now()}.${fileExtension}`;

        // Use the correct bucket name - this bucket should already exist in your Supabase project
        // You need to create this bucket manually in the Supabase dashboard and set it to public
        const bucketName = "public";

        // Generate a signed URL for uploading
        const { data, error } = await ctx.supabase.storage
          .from(bucketName)
          .createSignedUploadUrl(filePath);

        if (error) {
          console.error("[TRPC] Error generating upload URL:", error);
          throw new Error(`Failed to generate upload URL: ${error.message}`);
        }

        return {
          uploadUrl: data.signedUrl,
          filePath: `${bucketName}/${data.path}`,
        };
      } catch (error) {
        console.error("[TRPC] Unexpected error in getUploadUrl:", error);
        throw error;
      }
    }),

  createStudent: baseProcedure
    .input(
      z.object({
        userId: z.string(),
        firstname: z.string(),
        surname: z.string(),
        email: z.string().email(),
        year: z.number().int().min(1).max(5),
        programId: z.number().int().positive().optional(),
        specializationId: z.number().int().positive().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Check if student already exists
        const { data: existingStudent } = await ctx.supabase
          .from("Student")
          .select("id")
          .eq("id", input.userId)
          .single();

        if (existingStudent) {
          return {
            success: true,
            message: "Student already exists",
            studentId: input.userId,
          };
        }

        // Create student record
        const { error: studentError } = await ctx.supabase
          .from("Student")
          .insert({
            id: input.userId,
            firstname: input.firstname,
            surname: input.surname,
            email: input.email,
            year: input.year,
            created_at: new Date().toISOString(),
          });

        if (studentError) {
          console.error("[TRPC] Student creation error:", studentError);
          return {
            success: false,
            message: `Failed to create student: ${studentError.message}`,
          };
        }

        // Create program membership if provided
        if (input.programId) {
          const { error: programError } = await ctx.supabase
            .from("Membership")
            .insert({
              student: input.userId,
              group: input.programId,
              role: "student",
            });

          if (programError) {
            console.error("[TRPC] Program membership error:", programError);
            // Continue despite error, still consider the student creation successful
          }
        }

        // Create specialization membership if provided
        if (input.specializationId) {
          const { error: specError } = await ctx.supabase
            .from("Membership")
            .insert({
              student: input.userId,
              group: input.specializationId,
              role: "student",
            });

          if (specError) {
            console.error("[TRPC] Specialization membership error:", specError);
            // Continue despite error, still consider the student creation successful
          }
        }

        return {
          success: true,
          message: "Student record created successfully",
          studentId: input.userId,
        };
      } catch (error) {
        console.error("[TRPC] Unexpected error creating student:", error);
        return {
          success: false,
          message: "An unexpected error occurred",
        };
      }
    }),

  // Get students with admin role
  getAdminStudents: baseProcedure.query(async ({ ctx }) => {
    try {
      // First get all users with admin role
      const { data: adminUsers, error: adminError } = await ctx.supabase
        .from("user_roles")
        .select("id, role")
        .eq("role", "admin");

      if (adminError) {
        console.error("[TRPC] Error fetching admin users:", adminError);
        throw new Error(`Failed to fetch admin users: ${adminError.message}`);
      }

      if (!adminUsers || adminUsers.length === 0) {
        return [];
      }

      // Get the admin user IDs
      const adminIds = adminUsers.map((user) => user.id);

      // TEMP FIX: Check for users with internal roles but no admin role
      const { data: internalRoleUsers, error: internalError } =
        await ctx.supabase.from("internal_roles").select("student_id, role");

      if (!internalError && internalRoleUsers) {
        // Find users who have internal roles but no admin role
        const missingAdminUsers = internalRoleUsers.filter(
          (user) => !adminIds.includes(user.student_id)
        );

        if (missingAdminUsers.length > 0) {
          // Add these users to adminIds for this request (temporary solution)
          const missingIds = missingAdminUsers.map((user) => user.student_id);
          adminIds.push(...missingIds);
        }
      }

      // Fetch student records for these admin users
      const { data: students, error: studentsError } = await ctx.supabase
        .from("Student")
        .select("*")
        .in("id", adminIds);

      if (studentsError) {
        console.error("[TRPC] Error fetching admin students:", studentsError);
        throw new Error(
          `Failed to fetch admin students: ${studentsError.message}`
        );
      }

      console.log(
        "[TRPC] Found student records for admins:",
        students?.length || 0
      );

      // Fetch internal roles for these admin users
      const { data: internalRoles, error: rolesError } = await ctx.supabase
        .from("internal_roles")
        .select("*")
        .in("student_id", adminIds);

      if (rolesError) {
        console.error("[TRPC] Error fetching internal roles:", rolesError);
        // Don't throw error, just log it and continue
      }

      // Combine student data with internal roles
      const studentsWithRoles = students?.map((student) => {
        const roleData = internalRoles?.find(
          (r) => r.student_id === student.id
        );
        return {
          ...student,
          internal_role: roleData?.role || null,
        };
      });

      return studentsWithRoles || [];
    } catch (error) {
      console.error("[TRPC] Unexpected error in getAdminStudents:", error);
      throw new Error("Failed to fetch admin students");
    }
  }),

  // Get TPMember data for a student (for backward compatibility)
  getTPMember: baseProcedure.input(z.string()).query(async ({ ctx, input }) => {
    try {
      // First try to get the student data
      const { data: student, error: studentError } = await ctx.supabase
        .from("Student")
        .select("*")
        .eq("id", input)
        .single();

      if (studentError) {
        console.error(
          "[TRPC] Error fetching student for TPMember:",
          studentError
        );
        return { data: null, error: studentError.message };
      }

      // Format the student data to match TPMember structure
      const tpMemberData = {
        id: student.id,
        name: `${student.firstname || ""} ${student.surname || ""}`.trim(),
        position: "Admin", // Default position for admin students
        created_at: student.created_at,
        phone: null,
        picture_url: student.profile_image_url,
        tp_mail: student.email,
      };

      return { data: tpMemberData, error: null };
    } catch (error) {
      console.error("[TRPC] Unexpected error in getTPMember:", error);
      return { data: null, error: "Failed to fetch TPMember data" };
    }
  }),

  getById: baseProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const result = await ctx.supabase
        .from("Student")
        .select()
        .eq("id", input.id)
        .single();

      if (result.error) {
        handleSupabaseError(result.error);
      }
      return result.data;
    }),

  getMine: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      throw new TRPCError({ code: "UNAUTHORIZED" });
    }
    const result = await ctx.supabase
      .from("Student")
      .select()
      .eq("id", ctx.user.id)
      .single();

    if (result.error) {
      if (result.error.code === "PGRST116") {
        return null;
      }
      handleSupabaseError(result.error);
    }
    return result.data;
  }),

  resetLastYearChange: baseProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const { error } = await ctx.supabase
        .from("Student")
        .update({ last_year_change: null })
        .eq("id", input.id);

      if (error) {
        console.error("[TRPC] Error resetting last_year_change:", error);
        throw new Error(`Failed to reset last_year_change: ${error.message}`);
      }

      return { success: true };
    }),
});
