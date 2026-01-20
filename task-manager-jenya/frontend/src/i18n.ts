import i18n from 'i18next';
import Backend from 'i18next-http-backend';
import { initReactI18next } from 'react-i18next';

const staticResources = {
  en: {
    translation: {
      appTitle: 'Task Manager',
      login: 'Login',
      logout: 'Logout',
      email: 'Email',
      password: 'Password',
      userLogin: 'User Login',
      adminLogin: 'Admin Login',
      myTasks: 'My Tasks',
      searchPlaceholder: 'Search by title or description...',
      allStatuses: 'All Statuses',
      allPriorities: 'All Priorities',
      createNewTask: 'Create New Task',
      title: 'Title',
      description: 'Description',
      dueDate: 'Due Date',
      status: 'Status',
      priority: 'Priority',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      adminPanel: 'Admin Panel'
    }
  },
  he: {
    translation: {
      appTitle: 'מנהל משימות',
      login: 'התחברות',
      logout: 'התנתקות',
      email: 'אימייל',
      password: 'סיסמה',
      userLogin: 'התחברות משתמש',
      adminLogin: 'התחברות מנהל',
      myTasks: 'המשימות שלי',
      searchPlaceholder: 'חפש לפי כותרת או תיאור...',
      allStatuses: 'כל הסטטוסים',
      allPriorities: 'כל העדיפויות',
      createNewTask: 'צור משימה חדשה',
      title: 'כותרת',
      description: 'תיאור',
      dueDate: 'תאריך יעד',
      status: 'סטטוס',
      priority: 'עדיפות',
      save: 'שמור',
      cancel: 'ביטול',
      delete: 'מחק',
      edit: 'ערוך',
      adminPanel: 'פאנל ניהול'
    }
  }
};

const stored = localStorage.getItem('lang') || 'en';

i18n
  .use(Backend)
  .use(initReactI18next)
  .init({
    lng: stored,
    fallbackLng: 'en',
    resources: staticResources,
    ns: ['translation', 'task_statuses', 'task_priorities', 'errors'],
    defaultNS: 'translation',
    backend: {
      loadPath: '/api/translations/{{lng}}'
    },
    react: { useSuspense: true },
    interpolation: { escapeValue: false }
  });

export default i18n;
