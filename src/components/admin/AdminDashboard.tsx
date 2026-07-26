import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AdminSidebar, AdminModuleId } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';

// 20 Modules
import { OverviewModule } from './modules/OverviewModule';
import { DoctorManagementModule } from './modules/DoctorManagementModule';
import { CaseManagementModule } from './modules/CaseManagementModule';
import { DoctorVerificationModule } from './DoctorVerificationModule';
import { CommunityManagementModule } from './modules/CommunityManagementModule';
import { ReportsModerationModule } from './modules/ReportsModerationModule';
import { NotificationsModule } from './modules/NotificationsModule';
import { AnalyticsModule } from './modules/AnalyticsModule';
import { DatabaseExplorerModule } from './modules/DatabaseExplorerModule';
import { StorageManagerModule } from './modules/StorageManagerModule';
import { PlatformSettingsModule } from './modules/PlatformSettingsModule';
import { SecurityCenterModule } from './modules/SecurityCenterModule';
import { AuditLogsModule } from './modules/AuditLogsModule';
import { BackupRestoreModule } from './modules/BackupRestoreModule';
import { SupportTicketsModule } from './modules/SupportTicketsModule';
import { EmailOtpModule } from './modules/EmailOtpModule';
import { ApiConfigModule } from './modules/ApiConfigModule';
import { RolesPermissionsModule } from './modules/RolesPermissionsModule';
import { FeatureFlagsModule } from './modules/FeatureFlagsModule';
import { SystemHealthModule } from './modules/SystemHealthModule';

export const AdminDashboard: React.FC = () => {
  const { pendingDoctors, supportTickets } = useApp();
  const [activeModule, setActiveModule] = useState<AdminModuleId>('overview');
  const [searchTerm, setSearchTerm] = useState('');

  const openTicketsCount = supportTickets.filter(t => t.status === 'OPEN').length;

  return (
    <div className="flex min-h-screen bg-[#FAF8F5] text-[#1C1917] font-sans">
      
      {/* SaaS Left Sidebar Navigation */}
      <AdminSidebar
        activeModule={activeModule}
        setActiveModule={setActiveModule}
        pendingDoctorCount={pendingDoctors.length}
        openTicketsCount={openTicketsCount}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        
        {/* Sleek Enterprise Top Header */}
        <AdminHeader
          activeModule={activeModule}
          setActiveModule={setActiveModule}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />

        {/* Dynamic Active Module View */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          {activeModule === 'overview' && <OverviewModule setActiveModule={setActiveModule} />}
          {activeModule === 'doctors' && <DoctorManagementModule />}
          {activeModule === 'cases' && <CaseManagementModule />}
          {activeModule === 'verification' && <DoctorVerificationModule />}
          {activeModule === 'community' && <CommunityManagementModule />}
          {activeModule === 'reports' && <ReportsModerationModule />}
          {activeModule === 'notifications' && <NotificationsModule />}
          {activeModule === 'analytics' && <AnalyticsModule />}
          {activeModule === 'database' && <DatabaseExplorerModule />}
          {activeModule === 'storage' && <StorageManagerModule />}
          {activeModule === 'settings' && <PlatformSettingsModule />}
          {activeModule === 'security' && <SecurityCenterModule />}
          {activeModule === 'audit' && <AuditLogsModule />}
          {activeModule === 'backups' && <BackupRestoreModule />}
          {activeModule === 'tickets' && <SupportTicketsModule />}
          {activeModule === 'email_otp' && <EmailOtpModule />}
          {activeModule === 'api' && <ApiConfigModule />}
          {activeModule === 'roles' && <RolesPermissionsModule />}
          {activeModule === 'feature_flags' && <FeatureFlagsModule />}
          {activeModule === 'health' && <SystemHealthModule />}
        </main>

      </div>

    </div>
  );
};
