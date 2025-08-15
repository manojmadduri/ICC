export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instanciate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      branches: {
        Row: {
          code: string
          label: string
        }
        Insert: {
          code: string
          label: string
        }
        Update: {
          code?: string
          label?: string
        }
        Relationships: []
      }
      car_documents: {
        Row: {
          car_number: string
          cir_number: string
          complaint_id: string | null
          created_at: string
          document_name: string
          document_url: string
          id: string
          updated_at: string
          uploaded_at: string
          uploaded_by: string | null
        }
        Insert: {
          car_number: string
          cir_number: string
          complaint_id?: string | null
          created_at?: string
          document_name: string
          document_url: string
          id?: string
          updated_at?: string
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Update: {
          car_number?: string
          cir_number?: string
          complaint_id?: string | null
          created_at?: string
          document_name?: string
          document_url?: string
          id?: string
          updated_at?: string
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "car_documents_complaint_id_fkey"
            columns: ["complaint_id"]
            isOneToOne: false
            referencedRelation: "complaints"
            referencedColumns: ["id"]
          },
        ]
      }
      complaints: {
        Row: {
          assigned_to: string | null
          branch_name: string | null
          complaint_date: string
          complaint_number: string
          created_at: string
          customer_name: string
          defect_type: string
          id: string
          issue_description: string
          latitude: number | null
          location_accuracy: number | null
          location_timestamp: string | null
          longitude: number | null
          product_category: string
          region_code: string | null
          resolution_notes: string | null
          severity: string
          status: string
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          branch_name?: string | null
          complaint_date?: string
          complaint_number: string
          created_at?: string
          customer_name: string
          defect_type: string
          id?: string
          issue_description: string
          latitude?: number | null
          location_accuracy?: number | null
          location_timestamp?: string | null
          longitude?: number | null
          product_category: string
          region_code?: string | null
          resolution_notes?: string | null
          severity?: string
          status?: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          branch_name?: string | null
          complaint_date?: string
          complaint_number?: string
          created_at?: string
          customer_name?: string
          defect_type?: string
          id?: string
          issue_description?: string
          latitude?: number | null
          location_accuracy?: number | null
          location_timestamp?: string | null
          longitude?: number | null
          product_category?: string
          region_code?: string | null
          resolution_notes?: string | null
          severity?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      customers: {
        Row: {
          address: string | null
          branch_name: string | null
          city: string | null
          contact_person: string | null
          country: string | null
          created_at: string
          customer_name: string
          customer_number: string
          email: string | null
          id: string
          phone: string | null
          postal_code: string | null
          region: string | null
          region_code: string | null
          state: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          branch_name?: string | null
          city?: string | null
          contact_person?: string | null
          country?: string | null
          created_at?: string
          customer_name: string
          customer_number: string
          email?: string | null
          id?: string
          phone?: string | null
          postal_code?: string | null
          region?: string | null
          region_code?: string | null
          state?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          branch_name?: string | null
          city?: string | null
          contact_person?: string | null
          country?: string | null
          created_at?: string
          customer_name?: string
          customer_number?: string
          email?: string | null
          id?: string
          phone?: string | null
          postal_code?: string | null
          region?: string | null
          region_code?: string | null
          state?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      customers_staging: {
        Row: {
          address: string | null
          branch_name: string | null
          city: string | null
          contact_person: string | null
          country: string | null
          created_at: string
          customer_name: string
          customer_number: string
          email: string | null
          id: string
          phone: string | null
          postal_code: string | null
          region: string | null
          state: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          branch_name?: string | null
          city?: string | null
          contact_person?: string | null
          country?: string | null
          created_at?: string
          customer_name: string
          customer_number: string
          email?: string | null
          id?: string
          phone?: string | null
          postal_code?: string | null
          region?: string | null
          state?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          branch_name?: string | null
          city?: string | null
          contact_person?: string | null
          country?: string | null
          created_at?: string
          customer_name?: string
          customer_number?: string
          email?: string | null
          id?: string
          phone?: string | null
          postal_code?: string | null
          region?: string | null
          state?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      management_emails: {
        Row: {
          email: string
        }
        Insert: {
          email: string
        }
        Update: {
          email?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          car_id: string | null
          complaint_id: string | null
          created_at: string
          id: string
          is_read: boolean
          message: string
          title: string
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          car_id?: string | null
          complaint_id?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          title: string
          type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          car_id?: string | null
          complaint_id?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_car_id_fkey"
            columns: ["car_id"]
            isOneToOne: false
            referencedRelation: "car_documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_complaint_id_fkey"
            columns: ["complaint_id"]
            isOneToOne: false
            referencedRelation: "complaints"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          branch_name: string | null
          created_at: string
          department: string | null
          email: string | null
          first_name: string | null
          id: string
          is_active: boolean | null
          last_login: string | null
          last_name: string | null
          password_changed_at: string | null
          phone: string | null
          region_code: string | null
          selected_branch: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          branch_name?: string | null
          created_at?: string
          department?: string | null
          email?: string | null
          first_name?: string | null
          id?: string
          is_active?: boolean | null
          last_login?: string | null
          last_name?: string | null
          password_changed_at?: string | null
          phone?: string | null
          region_code?: string | null
          selected_branch?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          branch_name?: string | null
          created_at?: string
          department?: string | null
          email?: string | null
          first_name?: string | null
          id?: string
          is_active?: boolean | null
          last_login?: string | null
          last_name?: string | null
          password_changed_at?: string | null
          phone?: string | null
          region_code?: string | null
          selected_branch?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      sales_visits: {
        Row: {
          branch_name: string | null
          created_at: string
          customer_contact: string
          customer_name: string
          expected_sales_value: number | null
          expected_value: number | null
          id: string
          latitude: number | null
          location_accuracy: number | null
          location_timestamp: string | null
          longitude: number | null
          next_follow_up_date: string | null
          notes: string | null
          outcome: string | null
          purpose: string
          region_code: string | null
          representative_name: string
          status: string
          updated_at: string
          visit_date: string
          visit_number: string
          visit_type: string
        }
        Insert: {
          branch_name?: string | null
          created_at?: string
          customer_contact: string
          customer_name: string
          expected_sales_value?: number | null
          expected_value?: number | null
          id?: string
          latitude?: number | null
          location_accuracy?: number | null
          location_timestamp?: string | null
          longitude?: number | null
          next_follow_up_date?: string | null
          notes?: string | null
          outcome?: string | null
          purpose: string
          region_code?: string | null
          representative_name: string
          status?: string
          updated_at?: string
          visit_date: string
          visit_number: string
          visit_type: string
        }
        Update: {
          branch_name?: string | null
          created_at?: string
          customer_contact?: string
          customer_name?: string
          expected_sales_value?: number | null
          expected_value?: number | null
          id?: string
          latitude?: number | null
          location_accuracy?: number | null
          location_timestamp?: string | null
          longitude?: number | null
          next_follow_up_date?: string | null
          notes?: string | null
          outcome?: string | null
          purpose?: string
          region_code?: string | null
          representative_name?: string
          status?: string
          updated_at?: string
          visit_date?: string
          visit_number?: string
          visit_type?: string
        }
        Relationships: []
      }
      user_permissions: {
        Row: {
          action: string
          allowed: boolean | null
          created_at: string
          id: string
          module: string
          updated_at: string
          user_id: string
        }
        Insert: {
          action: string
          allowed?: boolean | null
          created_at?: string
          id?: string
          module: string
          updated_at?: string
          user_id: string
        }
        Update: {
          action?: string
          allowed?: boolean | null
          created_at?: string
          id?: string
          module?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          branch_name: string | null
          created_at: string
          id: string
          role: string
          role_enum: Database["public"]["Enums"]["app_role"] | null
          updated_at: string
          user_id: string
        }
        Insert: {
          branch_name?: string | null
          created_at?: string
          id?: string
          role: string
          role_enum?: Database["public"]["Enums"]["app_role"] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          branch_name?: string | null
          created_at?: string
          id?: string
          role?: string
          role_enum?: Database["public"]["Enums"]["app_role"] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_access_all_branches: {
        Args: { _user_id: string }
        Returns: boolean
      }
      current_region: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      current_role: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_car_number: {
        Args: { cir_number: string }
        Returns: string
      }
      generate_cir_number: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_customer_number: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_selected_branch: {
        Args: { _user_id: string }
        Returns: string
      }
      get_user_branch: {
        Args: { _user_id: string }
        Returns: string
      }
      get_user_role: {
        Args: { _user_id: string }
        Returns: string
      }
      has_permission: {
        Args: { _user_id: string; _module: string; _action: string }
        Returns: boolean
      }
      has_role: {
        Args: { _user_id: string; _role: string }
        Returns: boolean
      }
      is_icc_management_email: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_management: {
        Args: { _user_id: string }
        Returns: boolean
      }
      normalize_to_region_code: {
        Args: { input: string }
        Returns: string
      }
    }
    Enums: {
      app_role:
        | "admin"
        | "ceo"
        | "sales_head"
        | "vp_quality"
        | "quality_head"
        | "vp_sales_south"
        | "vp_sales_north"
        | "sales_team"
        | "quality_team"
        | "hr_head"
        | "technologist_north"
        | "technologist_south"
        | "plant_head"
        | "production_head"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "admin",
        "ceo",
        "sales_head",
        "vp_quality",
        "quality_head",
        "vp_sales_south",
        "vp_sales_north",
        "sales_team",
        "quality_team",
        "hr_head",
        "technologist_north",
        "technologist_south",
        "plant_head",
        "production_head",
      ],
    },
  },
} as const
