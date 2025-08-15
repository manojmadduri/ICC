import React from "react";

export const CardingMachineImage: React.FC = () => {
  return (
    <div className="h-full w-full auth-illustration-bg pointer-events-none" aria-hidden="true">
      <div className="h-full w-full flex items-center justify-center p-6 md:p-10">
        <img
          src="/lovable-uploads/5d985f29-7c0c-44bd-9d6c-fe8ebc6c7623.png"
          alt="Industrial carding machine with main drum, worker drum, and feed roller"
          loading="lazy"
          className="h-full w-full object-contain select-none"
        />
      </div>
    </div>
  );
};

export default CardingMachineImage;
