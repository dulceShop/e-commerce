import { BRAND } from "../../config/brand";

export default function AnnouncementBar() {
  return (
    <div className="bg-[#B3261E] px-4 py-2 text-center text-[0.625rem] font-semibold tracking-[0.15em] text-white uppercase">
      {BRAND.announcement}
    </div>
  );
}