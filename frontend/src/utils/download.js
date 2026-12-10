import api from '../api/axios';

const EXT = {
  'application/pdf': '.pdf',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
};

// resumes are private, so we fetch them with the token and save the blob
export async function downloadResume(applicationId) {
  const res = await api.get(`/applications/${applicationId}/resume`, { responseType: 'blob' });
  const url = URL.createObjectURL(res.data);
  const a = document.createElement('a');
  a.href = url;
  a.download = `resume${EXT[res.data.type] || ''}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}