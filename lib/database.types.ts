export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: {
          operationName?: string;
          query?: string;
          variables?: Json;
          extensions?: Json;
        };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      Comment: {
        Row: {
          comment: string | null;
          company: number | null;
          created_at: string;
          id: number;
          written_by: string | null;
        };
        Insert: {
          comment?: string | null;
          company?: number | null;
          created_at?: string;
          id?: number;
          written_by?: string | null;
        };
        Update: {
          comment?: string | null;
          company?: number | null;
          created_at?: string;
          id?: number;
          written_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "comments_written_by_fkey";
            columns: ["written_by"];
            isOneToOne: false;
            referencedRelation: "TPMember";
            referencedColumns: ["id"];
          },
        ];
      };
      Company: {
        Row: {
          contact: string;
          company_name: string;
          created_at: string;
          description: string | null;
          id: number;
          key_account: boolean | null;
          logo_url: string | null;
          org_number: number;
          responsible: string | null;
        };
        Insert: {
          company_name: string;
          created_at?: string;
          description?: string | null;
          id?: number;
          key_account?: boolean | null;
          logo_url?: string | null;
          org_number: number;
          responsible?: string | null;
        };
        Update: {
          company_name?: string;
          created_at?: string;
          description?: string | null;
          id?: number;
          key_account?: boolean | null;
          logo_url?: string | null;
          org_number?: number;
          responsible?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "companies_responsible_fkey";
            columns: ["responsible"];
            isOneToOne: false;
            referencedRelation: "Student";
            referencedColumns: ["id"];
          },
        ];
      };
      CompanyContactPerson: {
        Row: {
          company: number | null;
          created_at: string;
          email: string | null;
          id: number;
          iscurrent: boolean | null;
          name: string | null;
          phone: string | null;
        };
        Insert: {
          company?: number | null;
          created_at?: string;
          email?: string | null;
          id?: number;
          iscurrent?: boolean | null;
          name?: string | null;
          phone?: string | null;
        };
        Update: {
          company?: number | null;
          created_at?: string;
          email?: string | null;
          id?: number;
          iscurrent?: boolean | null;
          name?: string | null;
          phone?: string | null;
        };
        Relationships: [];
      };
      Event: {
        Row: {
          active: boolean | null;
          company: number | null;
          "date-posted": string | null;
          description: string | null;
          end_time: string | null;
          id: number;
          location: string | null;
          responsible: string | null;
          restaurant: string | null;
          start_time: string | null;
          title: string | null;
          total_capacity: number | null;
        };
        Insert: {
          active?: boolean | null;
          company?: number | null;
          "date-posted"?: string | null;
          description?: string | null;
          end_time?: string | null;
          id?: number;
          location?: string | null;
          responsible?: string | null;
          restaurant?: string | null;
          start_time?: string | null;
          title?: string | null;
          total_capacity?: number | null;
        };
        Update: {
          active?: boolean | null;
          company?: number | null;
          "date-posted"?: string | null;
          description?: string | null;
          end_time?: string | null;
          id?: number;
          location?: string | null;
          responsible?: string | null;
          restaurant?: string | null;
          start_time?: string | null;
          title?: string | null;
          total_capacity?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "events_responsible_fkey";
            columns: ["responsible"];
            isOneToOne: false;
            referencedRelation: "Student";
            referencedColumns: ["id"];
          },
        ];
      };
      Group: {
        Row: {
          contact_email: string | null;
          id: number;
          name: string;
          parent_group: number | null;
        };
        Insert: {
          contact_email?: string | null;
          id?: number;
          name: string;
          parent_group?: number | null;
        };
        Update: {
          contact_email?: string | null;
          id?: number;
          name?: string;
          parent_group?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "Group_parent_group_fkey";
            columns: ["parent_group"];
            isOneToOne: false;
            referencedRelation: "Group";
            referencedColumns: ["id"];
          },
        ];
      };
      internal_roles: {
        Row: {
          created_at: string;
          role: Database["public"]["Enums"]["internal_role"];
          student_id: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          role: Database["public"]["Enums"]["internal_role"];
          student_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          role?: Database["public"]["Enums"]["internal_role"];
          student_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "internal_roles_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: true;
            referencedRelation: "Student";
            referencedColumns: ["id"];
          },
        ];
      };
      JobListing: {
        Row: {
          company: number | null;
          contact_info: string | null;
          created_at: string;
          deadline: string | null;
          description: string | null;
          header: string | null;
          id: number;
          industry: string[] | null;
          location: string | null;
          position: string | null;
          search_url: string | null;
          year_level: number[] | null;
        };
        Insert: {
          company?: number | null;
          contact_info?: string | null;
          created_at?: string;
          deadline?: string | null;
          description?: string | null;
          header?: string | null;
          id?: number;
          industry?: string[] | null;
          location?: string | null;
          position?: string | null;
          search_url?: string | null;
          year_level?: number[] | null;
        };
        Update: {
          company?: number | null;
          contact_info?: string | null;
          created_at?: string;
          deadline?: string | null;
          description?: string | null;
          header?: string | null;
          id?: number;
          industry?: string[] | null;
          location?: string | null;
          position?: string | null;
          search_url?: string | null;
          year_level?: number[] | null;
        };
        Relationships: [];
      };
      Membership: {
        Row: {
          group: number | null;
          id: number;
          last_changed: string | null;
          role: string | null;
          student: string;
        };
        Insert: {
          group?: number | null;
          id?: number;
          last_changed?: string | null;
          role?: string | null;
          student: string;
        };
        Update: {
          group?: number | null;
          id?: number;
          last_changed?: string | null;
          role?: string | null;
          student?: string;
        };
        Relationships: [
          {
            foreignKeyName: "Membership_group_fkey";
            columns: ["group"];
            isOneToOne: false;
            referencedRelation: "Group";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "Membership_student_fkey";
            columns: ["student"];
            isOneToOne: false;
            referencedRelation: "Student";
            referencedColumns: ["id"];
          },
        ];
      };
      Penalty: {
        Row: {
          reason: string | null;
          source_event: number;
          user: string;
          weight: number | null;
        };
        Insert: {
          reason?: string | null;
          source_event: number;
          user: string;
          weight?: number | null;
        };
        Update: {
          reason?: string | null;
          source_event?: number;
          user?: string;
          weight?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "Penalty_source_event_fkey";
            columns: ["source_event"];
            isOneToOne: false;
            referencedRelation: "Event";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "Penalty_user_fkey";
            columns: ["user"];
            isOneToOne: false;
            referencedRelation: "Student";
            referencedColumns: ["id"];
          },
        ];
      };
      Pool: {
        Row: {
          activation_date: string | null;
          capacity: number | null;
          event: number;
          id: string;
          name: string | null;
          permission_group: number | null;
          year_restriction: number | null;
        };
        Insert: {
          activation_date?: string | null;
          capacity?: number | null;
          event: number;
          id?: string;
          name?: string | null;
          permission_group?: number | null;
          year_restriction?: number | null;
        };
        Update: {
          activation_date?: string | null;
          capacity?: number | null;
          event?: number;
          id?: string;
          name?: string | null;
          permission_group?: number | null;
          year_restriction?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "Pool_event_fkey";
            columns: ["event"];
            isOneToOne: false;
            referencedRelation: "Event";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "Pool_permission_group_fkey";
            columns: ["permission_group"];
            isOneToOne: false;
            referencedRelation: "Group";
            referencedColumns: ["id"];
          },
        ];
      };
      PoolPermission: {
        Row: {
          created_at: string;
          group_id: number;
          id: number;
          pool_id: string;
          year_restriction: number;
        };
        Insert: {
          created_at?: string;
          group_id: number;
          id?: number;
          pool_id: string;
          year_restriction: number;
        };
        Update: {
          created_at?: string;
          group_id?: number;
          id?: number;
          pool_id?: string;
          year_restriction?: number;
        };
        Relationships: [
          {
            foreignKeyName: "PoolPermission_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "Group";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "PoolPermission_pool_id_fkey";
            columns: ["pool_id"];
            isOneToOne: false;
            referencedRelation: "Pool";
            referencedColumns: ["id"];
          },
        ];
      };
      Registration: {
        Row: {
          event: number | null;
          id: number;
          pool: string | null;
          presence: string | null;
          registration_date: string | null;
          status: string | null;
          student: string;
          unregistration_date: string | null;
        };
        Insert: {
          event?: number | null;
          id?: number;
          pool?: string | null;
          presence?: string | null;
          registration_date?: string | null;
          status?: string | null;
          student: string;
          unregistration_date?: string | null;
        };
        Update: {
          event?: number | null;
          id?: number;
          pool?: string | null;
          presence?: string | null;
          registration_date?: string | null;
          status?: string | null;
          student?: string;
          unregistration_date?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "Registration_event_fkey";
            columns: ["event"];
            isOneToOne: false;
            referencedRelation: "Event";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "Registration_pool_fkey";
            columns: ["pool"];
            isOneToOne: false;
            referencedRelation: "Pool";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "Registration_student_fkey";
            columns: ["student"];
            isOneToOne: false;
            referencedRelation: "Student";
            referencedColumns: ["id"];
          },
        ];
      };
      Student: {
        Row: {
          created_at: string;
          email: string | null;
          firstname: string | null;
          id: string;
          last_year_change: string | null;
          profile_image_url: string | null;
          surname: string | null;
          year: number | null;
        };
        Insert: {
          created_at?: string;
          email?: string | null;
          firstname?: string | null;
          id?: string;
          last_year_change?: string | null;
          profile_image_url?: string | null;
          surname?: string | null;
          year?: number | null;
        };
        Update: {
          created_at?: string;
          email?: string | null;
          firstname?: string | null;
          id?: string;
          last_year_change?: string | null;
          profile_image_url?: string | null;
          surname?: string | null;
          year?: number | null;
        };
        Relationships: [];
      };
      SupportCase: {
        Row: {
          created_at: string;
          id: number;
          inquiry: string | null;
          last_response: string | null;
          resolved: boolean | null;
          student: string | null;
          type: string | null;
          update: boolean | null;
        };
        Insert: {
          created_at?: string;
          id?: number;
          inquiry?: string | null;
          last_response?: string | null;
          resolved?: boolean | null;
          student?: string | null;
          type?: string | null;
          update?: boolean | null;
        };
        Update: {
          created_at?: string;
          id?: number;
          inquiry?: string | null;
          last_response?: string | null;
          resolved?: boolean | null;
          student?: string | null;
          type?: string | null;
          update?: boolean | null;
        };
        Relationships: [
          {
            foreignKeyName: "support_cases_student_fkey";
            columns: ["student"];
            isOneToOne: false;
            referencedRelation: "Student";
            referencedColumns: ["id"];
          },
        ];
      };
      SupportMessage: {
        Row: {
          created_at: string;
          id: number;
          is_admin: boolean | null;
          support_case: number | null;
          text: string | null;
        };
        Insert: {
          created_at?: string;
          id?: number;
          is_admin?: boolean | null;
          support_case?: number | null;
          text?: string | null;
        };
        Update: {
          created_at?: string;
          id?: number;
          is_admin?: boolean | null;
          support_case?: number | null;
          text?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "SupportMessage_support_case_fkey";
            columns: ["support_case"];
            isOneToOne: false;
            referencedRelation: "SupportCase";
            referencedColumns: ["id"];
          },
        ];
      };
      TPMember: {
        Row: {
          created_at: string;
          id: string;
          name: string | null;
          phone: number | null;
          picture_url: string | null;
          position: string;
          tp_mail: string | null;
        };
        Insert: {
          created_at?: string;
          id?: string;
          name?: string | null;
          phone?: number | null;
          picture_url?: string | null;
          position: string;
          tp_mail?: string | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string | null;
          phone?: number | null;
          picture_url?: string | null;
          position?: string;
          tp_mail?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "tp_members_id_fkey";
            columns: ["id"];
            isOneToOne: true;
            referencedRelation: "Student";
            referencedColumns: ["id"];
          },
        ];
      };
      user_roles: {
        Row: {
          created_at: string;
          id: string;
          role: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id: string;
          role?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          role?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      demote_to_user: {
        Args: { user_id: string };
        Returns: undefined;
      };
      get_my_role: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      promote_to_admin: {
        Args: { user_id: string };
        Returns: undefined;
      };
    };
    Enums: {
      internal_role:
        | "Leder"
        | "Nestleder"
        | "Mentor"
        | "IT"
        | "IT-sjef"
        | "Bedrift"
        | "Bedriftsjef"
        | "Næringslivssjef"
        | "Salg"
        | "Planlegging"
        | "Økonomi"
        | "Økonomiansvarlig"
        | "Prosjekt"
        | "Prosjektsjef"
        | "MF"
        | "Markedsføringssjef"
        | "HR"
        | "HR-sjef";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DefaultSchema = Database[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      internal_role: [
        "Leder",
        "Nestleder",
        "Mentor",
        "IT",
        "IT-sjef",
        "Bedrift",
        "Bedriftsjef",
        "Næringslivssjef",
        "Salg",
        "Planlegging",
        "Økonomi",
        "Økonomiansvarlig",
        "Prosjekt",
        "Prosjektsjef",
        "MF",
        "Markedsføringssjef",
        "HR",
        "HR-sjef",
      ],
    },
  },
} as const;
