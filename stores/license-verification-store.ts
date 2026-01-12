import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface LicenseDocument {
  id: string;
  type: 'drivers_license' | 'national_id' | 'vehicle_registration';
  frontImageUri: string;
  backImageUri?: string;
  documentNumber: string;
  expiryDate: Date;
  uploadedAt: Date;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  reviewedAt?: Date;
  reviewedBy?: string;
}

interface LicenseVerificationState {
  documents: LicenseDocument[];
  verificationStatus: 'not_started' | 'pending' | 'approved' | 'rejected';
  isLoading: boolean;

  // Actions
  uploadDocument: (document: Omit<LicenseDocument, 'id' | 'uploadedAt' | 'status'>) => Promise<void>;
  deleteDocument: (id: string) => Promise<void>;
  simulateReview: (id: string, approved: boolean, reason?: string) => Promise<void>;
  loadDocuments: () => Promise<void>;
  getOverallStatus: () => 'not_started' | 'pending' | 'approved' | 'rejected';
}

const DOCUMENTS_STORAGE_KEY = '@ntumai_license_documents';

export const useLicenseVerificationStore = create<LicenseVerificationState>((set, get) => ({
  documents: [],
  verificationStatus: 'not_started',
  isLoading: false,

  uploadDocument: async (documentData) => {
    const newDocument: LicenseDocument = {
      ...documentData,
      id: `doc_${Date.now()}`,
      uploadedAt: new Date(),
      status: 'pending',
      expiryDate: new Date(documentData.expiryDate),
    };

    const documents = [...get().documents, newDocument];
    set({ documents, verificationStatus: 'pending' });

    try {
      await AsyncStorage.setItem(DOCUMENTS_STORAGE_KEY, JSON.stringify(documents));
    } catch (error) {
      console.error('Failed to save document:', error);
    }
  },

  deleteDocument: async (id) => {
    const documents = get().documents.filter((d) => d.id !== id);
    set({ documents });

    // Update overall status
    const status = get().getOverallStatus();
    set({ verificationStatus: status });

    try {
      await AsyncStorage.setItem(DOCUMENTS_STORAGE_KEY, JSON.stringify(documents));
    } catch (error) {
      console.error('Failed to delete document:', error);
    }
  },

  simulateReview: async (id, approved, reason) => {
    const documents = get().documents.map((doc) =>
      doc.id === id
        ? {
            ...doc,
            status: (approved ? 'approved' : 'rejected') as 'approved' | 'rejected',
            rejectionReason: reason,
            reviewedAt: new Date(),
            reviewedBy: 'Admin',
          }
        : doc
    );

    set({ documents });

    // Update overall status
    const status = get().getOverallStatus();
    set({ verificationStatus: status });

    try {
      await AsyncStorage.setItem(DOCUMENTS_STORAGE_KEY, JSON.stringify(documents));
    } catch (error) {
      console.error('Failed to update document status:', error);
    }
  },

  loadDocuments: async () => {
    set({ isLoading: true });

    try {
      const data = await AsyncStorage.getItem(DOCUMENTS_STORAGE_KEY);
      
      if (data) {
        const documents: LicenseDocument[] = JSON.parse(data, (key, value) => {
          if (key === 'uploadedAt' || key === 'expiryDate' || key === 'reviewedAt') {
            return value ? new Date(value) : undefined;
          }
          return value;
        });

        const status = get().getOverallStatus();
        set({ documents, verificationStatus: status });
      }
    } catch (error) {
      console.error('Failed to load documents:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  getOverallStatus: () => {
    const documents = get().documents;

    if (documents.length === 0) {
      return 'not_started';
    }

    const hasRejected = documents.some((d) => d.status === 'rejected');
    if (hasRejected) {
      return 'rejected';
    }

    const allApproved = documents.every((d) => d.status === 'approved');
    if (allApproved) {
      return 'approved';
    }

    return 'pending';
  },
}));
