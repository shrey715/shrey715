// Experience types
export interface Experience {
    id: string;
    title: string;
    organization: string;
    location?: string;
    duration: string;
    type?: string;
    highlights: string[];
}

export interface Achievement {
    id: string;
    title: string;
    organization: string;
    year: string;
    description: string;
}

// Project types
export interface Project {
    id: string;
    title: string;
    description: string;
    tech: string[];
    /** Shown as the project's domains instead of the ones its tags point at. */
    domains?: string[];
    link: string;
    image?: string;
    featured?: boolean;
    /** Position in the home-page gallery (1 = first). */
    featuredRank?: number;
    year?: string;
    status?: string;
    deployment_link?: string;
    /** URL segment for /projects/[slug], derived from the title. */
    slug: string;
    /** Real commit activity from GitHub, when the repo is public. */
    activity?: {
        bins: number[];
        commits: number;
        first: string;
        last: string;
    } | null;
}

// Skill types
export interface SkillCategory {
    title: string;
    skills: string[];
}

// Social & UI types
export interface SocialLink {
    icon: React.ComponentType<{ size?: number; className?: string }>;
    href: string;
    label: string;
    /** Opens in a new tab. Defaults to true — set false for internal routes. */
    external?: boolean;
}

export interface HobbyItem {
    icon: React.ComponentType<{ size?: number; className?: string }>;
    label: string;
    color: string;
}

// Coursework types
export interface CourseWork {
    label: string;
    /** Project page slug (internal link). */
    slug?: string;
    /** External URL, for repos that aren't on the projects page. */
    href?: string;
}

export interface Course {
    code: string;
    name: string;
    /** Semester id, e.g. "M25". */
    semester: string;
    /** Track id, e.g. "systems". */
    track: string;
    work?: CourseWork[];
}

export interface Semester {
    id: string;
    label: string;
    short: string;
    inProgress?: boolean;
}

export interface Coursework {
    program: { degree: string; field: string; school: string };
    semesters: Semester[];
    tracks: { id: string; title: string }[];
    courses: Course[];
}
