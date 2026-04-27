import { Sidebar } from './Sidebar.jsx';
import { Header } from './Header.jsx';

export function MainLayout({ children }) {
  return (
    <div className="flex h-screen bg-[#F8F7F4]">
      <Sidebar />
      <div className="flex-1 flex flex-col border-l-4 border-[#1F2933]">
        <Header />
        <main className="flex-1 overflow-auto bg-[#F8F7F4]">
          {children}
        </main>
      </div>
    </div>
  );
}
