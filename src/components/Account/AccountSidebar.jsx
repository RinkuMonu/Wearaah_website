import React from "react";
import { useNavigate } from "react-router-dom";
import { BsArrowClockwise } from "react-icons/bs";
import { CiWallet } from "react-icons/ci";
import { FiRefreshCw, FiTruck } from "react-icons/fi";
import { IoIosNotificationsOutline } from "react-icons/io";
import { LuUserRound } from "react-icons/lu";
import { MdLocationOn } from "react-icons/md";
import { RiLogoutCircleLine } from "react-icons/ri";
import { TbMessageReport } from "react-icons/tb";
import { VscPreview } from "react-icons/vsc";
import { useAuth } from "../service/AuthContext";

const ACCOUNT_MENU_ITEMS = [
  { id: "Overview", label: "Overview", icon: LuUserRound, path: "/userprofile?tab=Overview" },
  { id: "profile", label: "Profile", icon: LuUserRound, path: "/userprofile?tab=profile" },
  { id: "address", label: "Addresses", icon: MdLocationOn, path: "/userprofile?tab=address" },
  { id: "Orders", label: "Orders", icon: BsArrowClockwise, path: "/userprofile?tab=Orders" },
  { id: "track-order", label: "Track Order", icon: FiTruck, path: "/track-order" },
  { id: "return-order", label: "Return Order", icon: FiRefreshCw, path: "/return-order" },
  { id: "Reviews", label: "Reviews", icon: VscPreview, path: "/reviews" },
  { id: "offers", label: "Discounts & Bonuses", icon: IoIosNotificationsOutline, path: "/userprofile?tab=offers" },
  { id: "wallet", label: "My Wallet", icon: CiWallet, path: "/userprofile?tab=wallet" },
  { id: "complaint", label: "Help/Complaint", icon: TbMessageReport, path: "/userprofile?tab=complaint" },
];

export default function AccountSidebar({ activeId }) {
  const navigate = useNavigate();
  const { setUser, setLoginOpen } = useAuth();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setLoginOpen?.(true);
    navigate("/");
  };

  return (
    <aside className="w-full lg:sticky lg:top-24 lg:w-72 lg:self-start">
      <div className="bg-white border border-[#EAEAEA] rounded-2xl p-2.5 sm:p-3 shadow-xs">
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar lg:block lg:space-y-1 lg:overflow-visible lg:pb-0">
          {ACCOUNT_MENU_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.path)}
                className={`group flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 transition-all lg:w-full cursor-pointer ${
                  isActive
                    ? "bg-[#102A55] text-white font-semibold shadow-xs"
                    : "text-[#102A55] hover:bg-[#F7F6F2] hover:text-[#102A55]"
                }`}
              >
                <item.icon className="text-lg shrink-0" />
                <span className="whitespace-nowrap text-sm">
                  {item.label}
                </span>
              </button>
            );
          })}

          <div className="hidden lg:block my-2 border-t border-[#EAEAEA]" />

          <button
            type="button"
            onClick={handleLogout}
            className="group flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[#D62828] transition-all hover:bg-red-50 lg:w-full cursor-pointer"
          >
            <RiLogoutCircleLine className="text-lg shrink-0" />
            <span className="whitespace-nowrap text-sm font-medium">Log out</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
