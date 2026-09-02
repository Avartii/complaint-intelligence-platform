const API_BASE = 'http://localhost:3001/api';

interface NotifyParams {
  email: string;
  name: string;
  ticketId: string;
  title: string;
  priority: string;
  department: string;
}

interface NotifyResponse {
  success: boolean;
  previewUrl: string | null;
  error: string | null;
}

/**
 * Send an email notification request to the backend
 */
export async function sendEmailNotification(params: NotifyParams): Promise<NotifyResponse> {
  try {
    const res = await fetch(`${API_BASE}/complaints/notify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(params)
    });

    const json = await res.json();
    if (!res.ok) {
      throw new Error(json.error || 'Failed to send notification email');
    }
    return json as NotifyResponse;
  } catch (err: any) {
    console.error('Email API error:', err);
    return {
      success: false,
      previewUrl: null,
      error: err.message || 'Connection error'
    };
  }
}
