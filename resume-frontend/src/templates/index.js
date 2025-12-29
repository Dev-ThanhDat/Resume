import TemplateIT1 from '@/templates/it/TemplateIt1';
import TemplateSale1 from '@/templates/sale/TemplateSale1';

export const resumeTemplatesCategories = [
  {
    category: 'IT',
    templates: [{ id: 'template-it-1', component: TemplateIT1, colors: ['#000000', '#1E40AF'] }],
  },
  {
    category: 'Sale',
    templates: [{ id: 'template-sale-1', component: TemplateSale1, colors: ['#e58f30'] }],
  },
];
