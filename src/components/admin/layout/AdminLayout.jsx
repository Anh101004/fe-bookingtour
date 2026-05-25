import AdminSidebar from './AdminSidebar';

export default function AdminLayout({ children }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F7F4EE' }}>
      <AdminSidebar />
      <main style={{ 
        flex: 1, 
        marginLeft: '240px', 
        padding: '20px',
        overflowY: 'auto'
      }}>
        {children}
      </main>
    </div>
  );
}
