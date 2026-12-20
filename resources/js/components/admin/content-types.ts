/**
 * Display names and help text per content type (keys match
 * ContentActionController::TYPES).
 */
export const contentTypes: Record<string, { plural: string; description: string; newLabel: string }> = {
    pages: {
        plural: 'Pages',
        description: 'Home, About and Contact use fixed, editable sections. Legal pages (privacy, terms) use free text.',
        newLabel: 'New legal page',
    },
    categories: {
        plural: 'Categories',
        description: 'Groups for products and services. Each category has its own public page.',
        newLabel: 'New category',
    },
    products: {
        plural: 'Products & services',
        description: 'Each item has a detail page with an inquiry button. Mark items as featured to show them on the home page.',
        newLabel: 'New product or service',
    },
    projects: {
        plural: 'Portfolio',
        description: 'Case studies with challenge, solution and outcome. Featured projects appear on the home page.',
        newLabel: 'New project',
    },
    partners: {
        plural: 'Partners',
        description: 'Logos, descriptions and links. The order here is the order on the website.',
        newLabel: 'New partner',
    },
    team: {
        plural: 'Team',
        description: 'People shown in the team section of the About page.',
        newLabel: 'New team member',
    },
};
