import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface TemplateItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface OrderTemplate {
  id: string;
  name: string;
  category: string;
  items: TemplateItem[];
  totalAmount: number;
  lastUsed?: Date;
  useCount: number;
  createdAt: Date;
}

interface OrderTemplatesState {
  templates: OrderTemplate[];
  isLoading: boolean;
  
  // Actions
  createTemplate: (
    name: string,
    category: string,
    items: TemplateItem[]
  ) => Promise<void>;
  updateTemplate: (id: string, updates: Partial<OrderTemplate>) => Promise<void>;
  deleteTemplate: (id: string) => Promise<void>;
  useTemplate: (id: string) => Promise<OrderTemplate | null>;
  loadTemplates: () => Promise<void>;
  getTemplatesByCategory: (category: string) => OrderTemplate[];
}

const TEMPLATES_STORAGE_KEY = '@ntumai_order_templates';

export const useOrderTemplatesStore = create<OrderTemplatesState>((set, get) => ({
  templates: [],
  isLoading: false,

  createTemplate: async (name, category, items) => {
    const totalAmount = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const newTemplate: OrderTemplate = {
      id: `template_${Date.now()}`,
      name,
      category,
      items,
      totalAmount,
      useCount: 0,
      createdAt: new Date(),
    };

    const templates = [...get().templates, newTemplate];
    set({ templates });

    try {
      await AsyncStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(templates));
    } catch (error) {
      console.error('Failed to save template:', error);
    }
  },

  updateTemplate: async (id, updates) => {
    const templates = get().templates.map((template) => {
      if (template.id === id) {
        const updatedTemplate = { ...template, ...updates };
        
        // Recalculate total if items changed
        if (updates.items) {
          updatedTemplate.totalAmount = updates.items.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
          );
        }
        
        return updatedTemplate;
      }
      return template;
    });

    set({ templates });

    try {
      await AsyncStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(templates));
    } catch (error) {
      console.error('Failed to update template:', error);
    }
  },

  deleteTemplate: async (id) => {
    const templates = get().templates.filter((template) => template.id !== id);
    set({ templates });

    try {
      await AsyncStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(templates));
    } catch (error) {
      console.error('Failed to delete template:', error);
    }
  },

  useTemplate: async (id) => {
    const template = get().templates.find((t) => t.id === id);
    
    if (!template) {
      return null;
    }

    // Update usage stats
    await get().updateTemplate(id, {
      lastUsed: new Date(),
      useCount: template.useCount + 1,
    });

    return template;
  },

  loadTemplates: async () => {
    set({ isLoading: true });

    try {
      const templatesData = await AsyncStorage.getItem(TEMPLATES_STORAGE_KEY);
      
      if (templatesData) {
        const templates: OrderTemplate[] = JSON.parse(templatesData, (key, value) => {
          if (key === 'lastUsed' || key === 'createdAt') {
            return value ? new Date(value) : undefined;
          }
          return value;
        });

        set({ templates });
      }
    } catch (error) {
      console.error('Failed to load templates:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  getTemplatesByCategory: (category) => {
    if (category === 'all') {
      return get().templates;
    }
    
    return get().templates.filter((template) => template.category === category);
  },
}));
