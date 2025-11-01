import React from "react";

const BoxButton = ({ children, className = "", ...props }) => {
  return (
    <button
      {...props}
      className={`
        bg-[#1f1f1f] text-zinc-200
        border border-zinc-700
        px-4 py-1.5 rounded-md
        font-medium tracking-wide
        transition-all duration-150
        hover:bg-[#2a2a2a]
        active:bg-[#333]
        ${className}
      `}
    >
      {children}
    </button>
  );
};

export default BoxButton;
