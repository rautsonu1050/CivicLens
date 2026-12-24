import React from 'react';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { NotificationProvider } from './context/NotificationContext.jsx';
import { AssistantProvider } from './context/AssistantContext.jsx';
import { AppRoutes } from './routes/AppRoutes.jsx';

export default function App() {
  return (
    <ThemeProvider>
      <NotificationProvider>
        <AssistantProvider>
          <AppRoutes />
        </AssistantProvider>
      </NotificationProvider>
    </ThemeProvider>
  );
}