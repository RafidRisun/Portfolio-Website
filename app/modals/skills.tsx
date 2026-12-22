import React from "react";
import { dotFont } from "../font/localFonts";
import { IoIosClose } from "react-icons/io";
import { skillGroups } from "../data";

export default function Skills({
  setModal,
}: {
  setModal: (value: boolean) => void;
}) {
  const closeModal = () => {
    setModal(false);
  };
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 text-white">
      <div className="bg-black rounded p-7 shadow-xl w-full max-w-xl max-h-[90dvh] border border-gray-300 flex flex-col gap-5 relative">
        <button
          className="text-white text-4xl absolute top-2 right-2 cursor-pointer hover:text-gray-400"
          onClick={closeModal}
          aria-label="Close skills"
        >
          <IoIosClose />
        </button>
        <h2 className={`${dotFont.className} text-2xl mb-4`}>Skills</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-h-0 overflow-y-auto overscroll-contain" tabIndex={0}>
          {skillGroups.map(group => (
            <section key={group.name}>
              <h3 className={`${dotFont.className} text-xl mb-4`}>{group.name}</h3>
              <ul className="list-disc list-inside space-y-2 text-left">
                {group.items.map(item => <li key={item.id}>{item.label}</li>)}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
