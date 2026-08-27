import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User | null;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface PlatformSettings {
    currency: string;
    locale: string;
    timezone: string;
    date_format: string;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    branding?: SiteBranding;
    platform?: PlatformSettings;
    flash?: {
        success?: string;
    };
    [key: string]: unknown;
}

export interface CmsRole {
    id: number;
    name: string;
    slug: string;
    description?: string | null;
}

export interface CmsModule {
    id: number;
    name: string;
    slug: string;
    description?: string | null;
}

export interface CoachProfile {
    id: number;
    user_id: number;
    slug?: string | null;
    display_name: string;
    headline?: string | null;
    bio?: string | null;
    status: string;
    trial_started_at?: string | null;
    trial_ends_at?: string | null;
    published_at?: string | null;
    created_at?: string;
    updated_at?: string;
}

export interface SiteBranding {
    id: number;
    site_name: string;
    tagline?: string | null;
    primary_color: string;
    logo_path?: string | null;
    logo_url?: string | null;
    favicon_path?: string | null;
    favicon_url?: string | null;
    hero_banner_path?: string | null;
    hero_banner_url?: string | null;
}

export interface ContentPage {
    id?: number;
    title: string;
    slug: string;
    nav_label?: string | null;
    hero_title?: string | null;
    hero_subtitle?: string | null;
    excerpt?: string | null;
    body?: string | null;
    sort_order?: number;
    is_published?: boolean;
    published_at?: string | null;
}

export interface PaginationLink {
    url?: string | null;
    label: string;
    active: boolean;
}

export interface PaginatedData<T> {
    data: T[];
    links: PaginationLink[];
    current_page: number;
    from?: number | null;
    to?: number | null;
    total: number;
    per_page: number;
}

export interface OjtProgramImage {
    id: number;
    ojt_program_id: number;
    path: string;
    image_url?: string | null;
    is_primary: boolean;
    sort_order: number;
}

export interface OjtProgram {
    id: number;
    title: string;
    slug: string;
    summary?: string | null;
    description?: string | null;
    duration?: string | null;
    delivery_mode: string;
    requirements?: string | null;
    image_path?: string | null;
    image_url?: string | null;
    primary_image_url?: string | null;
    images?: OjtProgramImage[];
    is_published: boolean;
    published_at?: string | null;
    inquiries_count?: number;
    created_at?: string;
    updated_at?: string;
}

export interface OjtInquiry {
    id: number;
    ojt_program_id?: number | null;
    full_name: string;
    email: string;
    phone?: string | null;
    school?: string | null;
    course?: string | null;
    year_level?: string | null;
    message?: string | null;
    status: string;
    assigned_to?: number | null;
    responded_at?: string | null;
    created_at?: string;
    updated_at?: string;
    program?: Pick<OjtProgram, 'id' | 'title' | 'slug'> | null;
    assignee?: Pick<User, 'id' | 'name'> | null;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    role: string;
    status: string;
    terms_accepted_at?: string | null;
    cms_role?: CmsRole | null;
    cms_modules?: CmsModule[];
    coach_profile?: CoachProfile | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
}