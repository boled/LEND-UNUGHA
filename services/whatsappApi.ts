export interface WhatsappSettings {
  enabled: boolean;
  apiEndpoint: string;
  sessionName: string;
  token: string;
}

const API_BASE = '/api';

const handleResponse = async (response: Response) => {
    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'An unknown error occurred' }));
        throw new Error(error.message || `HTTP error ${response.status}`);
    }
    return response.json();
};

// Get settings from the backend
export const getWhatsappSettings = async (): Promise<WhatsappSettings> => {
    const response = await fetch(`${API_BASE}/settings/whatsapp`);
    const settings = await handleResponse(response);
    
    // Set default values for any missing keys to prevent issues in the UI
    return {
        enabled: settings.enabled ?? false,
        apiEndpoint: settings.apiEndpoint ?? '',
        sessionName: settings.sessionName ?? '',
        token: settings.token ?? '',
    };
};

// Save settings to the backend
export const saveWhatsappSettings = async (settings: WhatsappSettings): Promise<void> => {
    const response = await fetch(`${API_BASE}/settings/whatsapp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
    });
    await handleResponse(response);
};
