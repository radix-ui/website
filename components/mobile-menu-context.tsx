"use client";
import * as React from "react";

const MobileMenuContext = React.createContext<{
	open: boolean;
	setOpen: React.Dispatch<React.SetStateAction<boolean>>;
	menuRootRef: React.RefObject<HTMLDivElement | null>;
	triggerRef: React.RefObject<HTMLButtonElement | null>;
}>({
	open: false,
	setOpen: () => void 0,
	menuRootRef: { current: null },
	triggerRef: { current: null },
});
MobileMenuContext.displayName = "MobileMenuContext";

const useMobileMenuContext = () => React.use(MobileMenuContext);

const MobileMenuOverlayContext = React.createContext(false);

export { MobileMenuContext, MobileMenuOverlayContext, useMobileMenuContext };
