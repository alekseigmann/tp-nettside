export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      comments: {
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
            foreignKeyName: "comments_company_fkey";
            columns: ["company"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["org_number"];
          },
          {
            foreignKeyName: "comments_written_by_fkey";
            columns: ["written_by"];
            isOneToOne: false;
            referencedRelation: "tp_members";
            referencedColumns: ["id"];
          },
        ];
      };
      companies: {
        Row: {
          company_name: string;
          created_at: string;
          description: string | null;
          key_account: boolean | null;
          logo_url: string | null;
          org_number: number;
          responsible: string | null;
        };
        Insert: {
          company_name: string;
          created_at?: string;
          description?: string | null;
          key_account?: boolean | null;
          logo_url?: string | null;
          org_number: number;
          responsible?: string | null;
        };
        Update: {
          company_name?: string;
          created_at?: string;
          description?: string | null;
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
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
        ];
      };
      company_contact_person: {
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
        Relationships: [
          {
            foreignKeyName: "company_contact_person_company_fkey";
            columns: ["company"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["org_number"];
          },
        ];
      };
      event_studies: {
        Row: {
          allowed_years: Json[] | null;
          event_id: number | null;
          id: number;
          study_id: string | null;
        };
        Insert: {
          allowed_years?: Json[] | null;
          event_id?: number | null;
          id?: number;
          study_id?: string | null;
        };
        Update: {
          allowed_years?: Json[] | null;
          event_id?: number | null;
          id?: number;
          study_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "event_studies_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "events";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "event_studies_study_id_fkey";
            columns: ["study_id"];
            isOneToOne: false;
            referencedRelation: "study";
            referencedColumns: ["name"];
          },
          {
            foreignKeyName: "event_studies_study_id_fkey1";
            columns: ["study_id"];
            isOneToOne: false;
            referencedRelation: "subPrograms";
            referencedColumns: ["name_subprogram"];
          },
        ];
      };
      events: {
        Row: {
          company: string | null;
          date: string | null;
          datePosted: string | null;
          description: string | null;
          id: number;
          place: string | null;
          posted: boolean | null;
          responsible: string | null;
          restaurant: string | null;
          students: number | null;
          title: string | null;
        };
        Insert: {
          company?: string | null;
          date?: string | null;
          datePosted?: string | null;
          description?: string | null;
          id?: number;
          place?: string | null;
          posted?: boolean | null;
          responsible?: string | null;
          restaurant?: string | null;
          students?: number | null;
          title?: string | null;
        };
        Update: {
          company?: string | null;
          date?: string | null;
          datePosted?: string | null;
          description?: string | null;
          id?: number;
          place?: string | null;
          posted?: boolean | null;
          responsible?: string | null;
          restaurant?: string | null;
          students?: number | null;
          title?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "events_responsible_fkey";
            columns: ["responsible"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
        ];
      };
      jobads: {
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
        Relationships: [
          {
            foreignKeyName: "jobads_company_fkey";
            columns: ["company"];
            isOneToOne: false;
            referencedRelation: "companies";
            referencedColumns: ["org_number"];
          },
        ];
      };
      role: {
        Row: {
          admin: boolean;
          basic: boolean;
          board: boolean;
          Ekstern: boolean | null;
          IT: boolean | null;
          role: string;
        };
        Insert: {
          admin: boolean;
          basic: boolean;
          board: boolean;
          Ekstern?: boolean | null;
          IT?: boolean | null;
          role: string;
        };
        Update: {
          admin?: boolean;
          basic?: boolean;
          board?: boolean;
          Ekstern?: boolean | null;
          IT?: boolean | null;
          role?: string;
        };
        Relationships: [];
      };
      student_in_study: {
        Row: {
          specialization: string | null;
          student_id: string;
          study: string;
          year: number | null;
        };
        Insert: {
          specialization?: string | null;
          student_id?: string;
          study: string;
          year?: number | null;
        };
        Update: {
          specialization?: string | null;
          student_id?: string;
          study?: string;
          year?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "student_in_study_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "student_in_study_study_fkey";
            columns: ["study"];
            isOneToOne: false;
            referencedRelation: "study";
            referencedColumns: ["name"];
          },
        ];
      };
      students: {
        Row: {
          created_at: string;
          email: string | null;
          firstname: string | null;
          id: string;
          role: string | null;
          study: string | null;
          subprogram: string | null;
          surname: string | null;
          year: number | null;
        };
        Insert: {
          created_at?: string;
          email?: string | null;
          firstname?: string | null;
          id?: string;
          role?: string | null;
          study?: string | null;
          subprogram?: string | null;
          surname?: string | null;
          year?: number | null;
        };
        Update: {
          created_at?: string;
          email?: string | null;
          firstname?: string | null;
          id?: string;
          role?: string | null;
          study?: string | null;
          subprogram?: string | null;
          surname?: string | null;
          year?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "students_role_fkey";
            columns: ["role"];
            isOneToOne: false;
            referencedRelation: "role";
            referencedColumns: ["role"];
          },
          {
            foreignKeyName: "students_study_fkey";
            columns: ["study"];
            isOneToOne: false;
            referencedRelation: "study";
            referencedColumns: ["name"];
          },
          {
            foreignKeyName: "students_subprogram_fkey";
            columns: ["subprogram"];
            isOneToOne: false;
            referencedRelation: "subPrograms";
            referencedColumns: ["name_subprogram"];
          },
        ];
      };
      study: {
        Row: {
          name: string;
          type: string;
        };
        Insert: {
          name: string;
          type: string;
        };
        Update: {
          name?: string;
          type?: string;
        };
        Relationships: [];
      };
      subPrograms: {
        Row: {
          name_subprogram: string;
          parentprogram: string | null;
          year: number[] | null;
        };
        Insert: {
          name_subprogram: string;
          parentprogram?: string | null;
          year?: number[] | null;
        };
        Update: {
          name_subprogram?: string;
          parentprogram?: string | null;
          year?: number[] | null;
        };
        Relationships: [
          {
            foreignKeyName: "subPrograms_parentprogram_fkey";
            columns: ["parentprogram"];
            isOneToOne: false;
            referencedRelation: "study";
            referencedColumns: ["name"];
          },
        ];
      };
      support_cases: {
        Row: {
          created_at: string;
          id: number;
          inquiry: string | null;
          last_response: string | null;
          responsible: string | null;
          status: boolean | null;
          student: string | null;
          type: string | null;
        };
        Insert: {
          created_at?: string;
          id?: number;
          inquiry?: string | null;
          last_response?: string | null;
          responsible?: string | null;
          status?: boolean | null;
          student?: string | null;
          type?: string | null;
        };
        Update: {
          created_at?: string;
          id?: number;
          inquiry?: string | null;
          last_response?: string | null;
          responsible?: string | null;
          status?: boolean | null;
          student?: string | null;
          type?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "support_cases_responsible_fkey1";
            columns: ["responsible"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "support_cases_student_fkey";
            columns: ["student"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
        ];
      };
      tp_members: {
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
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type PublicSchema = Database[Extract<keyof Database, "public">];

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (PublicSchema["Tables"] & PublicSchema["Views"])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
      Database[PublicTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (PublicSchema["Tables"] &
        PublicSchema["Views"])
    ? (PublicSchema["Tables"] &
        PublicSchema["Views"])[PublicTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  PublicEnumNameOrOptions extends
    | keyof PublicSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : PublicEnumNameOrOptions extends keyof PublicSchema["Enums"]
    ? PublicSchema["Enums"][PublicEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof PublicSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof PublicSchema["CompositeTypes"]
    ? PublicSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;
