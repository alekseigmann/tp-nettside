"use client";
import { trpc } from "@/server/api/trpc/client";
import { TRPCClientError } from "@trpc/client";

const useMemberships = () => {
  // Get all memberships for a student
  const getMembershipsByStudent = (studentId: string) => {
    return trpc.memberships.getByStudent.useQuery(
      { student: studentId },
      {
        enabled: !!studentId,
      }
    );
  };

  // Get the current authenticated user's groups
  const getMyGroups = () => {
    return trpc.memberships.getMyGroups.useQuery(undefined, {
      // This will only run for authenticated users
      retry: false,
    });
  };

  // Get program memberships for a student (groups without parent)
  const getStudentPrograms = (studentId: string) => {
    const { data: memberships, ...rest } =
      trpc.memberships.getByStudent.useQuery(
        { student: studentId },
        {
          enabled: !!studentId,
        }
      );

    // For debugging
    if (memberships) {
      console.log("Raw memberships for programs:", memberships);
      if (memberships.length > 0) {
        console.log("First membership in programs:", memberships[0]);
        if (memberships[0].Group) {
          console.log("Group structure:", memberships[0].Group);
        } else {
          console.log("No Group property found in first membership");
        }
      } else {
        console.log("No memberships found for programs");
      }
    }

    // More comprehensive approach to filtering programs
    const programs: any[] = [];
    if (memberships) {
      for (const m of memberships) {
        try {
          // Try different ways of accessing the data
          if (m.Group && m.Group.parent_group === null) {
            programs.push(m);
            console.log("Added program (via Group):", m.Group);
          } else if (m.parent_group === null) {
            programs.push(m);
            console.log("Added program (direct access):", m);
          }
        } catch (error) {
          console.error("Error processing membership:", error);
        }
      }
    }

    return {
      data: programs,
      ...rest,
    };
  };

  // Get specialization memberships for a student (groups with parent)
  const getStudentSpecializations = (studentId: string) => {
    // Should be the same as getStudentPrograms but with parent_group !== null
    const { data: memberships, ...rest } =
      trpc.memberships.getByStudent.useQuery(
        { student: studentId },
        {
          enabled: !!studentId,
        }
      );

    // For debugging
    if (memberships) {
      console.log("Raw memberships for specializations:", memberships);
    }

    // More comprehensive approach to filtering specializations
    const specializations: any[] = [];
    if (memberships) {
      for (const m of memberships) {
        if (m.Group && m.Group.parent_group !== null) {
          console.log("[PARENT]", m.Group.parent_group);
          specializations.push(m);
          console.log("Added specialization (via Group):", m.Group);
        } else if (m.parent_group !== null) {
          specializations.push(m);
          console.log("Added specialization (direct access):", m);
        }
      }
    }
    return {
      data: specializations,
      ...rest,
    };
  };

  // Get both program and specialization for a student in a single call
  const getStudentProgramAndSpecialization = (studentId: string) => {
    return trpc.memberships.getStudentProgramAndSpecialization.useQuery(
      { student: studentId },
      {
        enabled: !!studentId,
      }
    );
  };

  // Create a new membership
  const createMembership = () => {
    return trpc.memberships.create.useMutation();
  };

  // Assign a student to a study program and optional specialization
  const assignStudyProgram = () => {
    return trpc.memberships.assignStudyProgram.useMutation();
  };

  return {
    getMembershipsByStudent,
    getMyGroups,
    getStudentPrograms,
    getStudentSpecializations,
    getStudentProgramAndSpecialization,
    createMembership,
    assignStudyProgram,
  };
};

export default useMemberships;
