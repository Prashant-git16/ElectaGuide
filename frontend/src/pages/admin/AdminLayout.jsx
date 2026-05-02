import { Outlet } from "react-router-dom";
export default function AdminLayout() { 
  return (
    <div>
      <h2 className="p-4 bg-amber-900/30 text-amber-500 font-bold border-b border-amber-900/50">Admin Area</h2>
      <Outlet />
    </div>
  ); 
}