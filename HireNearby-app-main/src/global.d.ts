declare module "react" {
  namespace React {
    type ReactNode = any;
    type ReactElement = any;
    interface ComponentProps<T> {
      children?: ReactNode;
    }
    type FC<P = {}> = (props: P) => ReactElement | null;
    type ComponentType<P = {}> = FC<P>;
    type FormEvent<T = Element> = any;
    type ChangeEvent<T = Element> = any;
  }
  const React: any;
  export default React;
  export { React };
  export function useState<S>(initialState: S | (() => S)): [S, any];
  export function useEffect(effect: () => void | (() => void), deps?: any[]): void;
  export function useRef<T>(initialValue: T | null): { current: T | null };
  export function createContext<T>(defaultValue: T): { Provider: any; Consumer: any };
  export function useContext<T>(context: { Provider: any; Consumer: any }): T;
  export function createElement(type: any, props: any, ...children: any[]): any;
  export const Fragment: any;
  export type FormEvent<T = Element> = any;
  export type ChangeEvent<T = Element> = any;
  export interface ImgHTMLAttributes<T> extends HTMLAttributes<T> {
    alt?: string;
    crossOrigin?: "anonymous" | "use-credentials" | "";
    decoding?: "async" | "auto" | "sync";
    height?: number | string;
    loading?: "eager" | "lazy";
    referrerPolicy?: HTMLAttributeReferrerPolicy;
    sizes?: string;
    src?: string;
    srcSet?: string;
    useMap?: string;
    width?: number | string;
  }
  export interface HTMLAttributes<T> extends AriaAttributes, DOMAttributes<T> {
    accessKey?: string;
    autoCapitalize?: string;
    autoCorrect?: string;
    autoSave?: string;
    className?: string;
    contentEditable?: Booleanish | "inherit";
    contextMenu?: string;
    datatype?: string;
    defaultChecked?: boolean;
    defaultValue?: string | number | readonly string[];
    dir?: string;
    draggable?: Booleanish;
    hidden?: boolean;
    id?: string;
    inlist?: any;
    inputMode?: "none" | "text" | "tel" | "url" | "email" | "numeric" | "decimal" | "search";
    is?: string;
    itemID?: string;
    itemProp?: string;
    itemRef?: string;
    itemScope?: boolean;
    itemType?: string;
    lang?: string;
    nonce?: string;
    spellCheck?: Booleanish;
    style?: any;
    tabIndex?: number;
    title?: string;
    translate?: "yes" | "no";
    typeof?: string;
    unselectable?: "on" | "off";
    vocab?: string;
  }
  export interface AriaAttributes {
    "aria-activedescendant"?: string;
    "aria-atomic"?: Booleanish;
    "aria-autocomplete"?: "none" | "inline" | "list" | "both";
    "aria-busy"?: Booleanish;
    "aria-checked"?: boolean | "false" | "mixed" | "true";
    "aria-colcount"?: number;
    "aria-colindex"?: number;
    "aria-colspan"?: number;
    "aria-controls"?: string;
    "aria-current"?: boolean | "false" | "true" | "page" | "step" | "location" | "date" | "time";
    "aria-describedby"?: string;
    "aria-details"?: string;
    "aria-disabled"?: Booleanish;
    "aria-dropeffect"?: "none" | "copy" | "execute" | "link" | "move" | "popup";
    "aria-errormessage"?: string;
    "aria-expanded"?: Booleanish;
    "aria-flowto"?: string;
    "aria-grabbed"?: Booleanish;
    "aria-haspopup"?: boolean | "false" | "true" | "menu" | "listbox" | "tree" | "grid" | "dialog";
    "aria-hidden"?: Booleanish;
    "aria-invalid"?: boolean | "false" | "true" | "grammar" | "spelling";
    "aria-keyshortcuts"?: string;
    "aria-label"?: string;
    "aria-labelledby"?: string;
    "aria-level"?: number;
    "aria-live"?: "off" | "assertive" | "polite";
    "aria-modal"?: Booleanish;
    "aria-multiline"?: Booleanish;
    "aria-multiselectable"?: Booleanish;
    "aria-orientation"?: "horizontal" | "vertical";
    "aria-owns"?: string;
    "aria-placeholder"?: string;
    "aria-posinset"?: number;
    "aria-pressed"?: boolean | "false" | "mixed" | "true";
    "aria-readonly"?: Booleanish;
    "aria-relevant"?: "additions" | "additions removals" | "additions text" | "all" | "removals" | "removals additions" | "removals text" | "text" | "text additions" | "text removals";
    "aria-required"?: Booleanish;
    "aria-roledescription"?: string;
    "aria-rowcount"?: number;
    "aria-rowindex"?: number;
    "aria-rowspan"?: number;
    "aria-selected"?: Booleanish;
    "aria-setsize"?: number;
    "aria-sort"?: "none" | "ascending" | "descending" | "other";
    "aria-valuemax"?: number;
    "aria-valuemin"?: number;
    "aria-valuenow"?: number;
    "aria-valuetext"?: string;
  }
  export interface DOMAttributes<T> {
    children?: any;
    dangerouslySetInnerHTML?: {
      __html: string;
    };
    onCopy?: any;
    onCopyCapture?: any;
    onCut?: any;
    onCutCapture?: any;
    onPaste?: any;
    onPasteCapture?: any;
    onCompositionEnd?: any;
    onCompositionEndCapture?: any;
    onCompositionStart?: any;
    onCompositionStartCapture?: any;
    onCompositionUpdate?: any;
    onCompositionUpdateCapture?: any;
    onFocus?: any;
    onFocusCapture?: any;
    onBlur?: any;
    onBlurCapture?: any;
    onChange?: any;
    onChangeCapture?: any;
    onBeforeInput?: any;
    onBeforeInputCapture?: any;
    onInput?: any;
    onInputCapture?: any;
    onReset?: any;
    onResetCapture?: any;
    onSubmit?: any;
    onSubmitCapture?: any;
    onInvalid?: any;
    onInvalidCapture?: any;
    onLoad?: any;
    onLoadCapture?: any;
    onError?: any;
    onErrorCapture?: any;
    onKeyDown?: any;
    onKeyDownCapture?: any;
    onKeyPress?: any;
    onKeyPressCapture?: any;
    onKeyUp?: any;
    onKeyUpCapture?: any;
    onAbort?: any;
    onAbortCapture?: any;
    onCanPlay?: any;
    onCanPlayCapture?: any;
    onCanPlayThrough?: any;
    onCanPlayThroughCapture?: any;
    onDurationChange?: any;
    onDurationChangeCapture?: any;
    onEmptied?: any;
    onEmptiedCapture?: any;
    onEncrypted?: any;
    onEncryptedCapture?: any;
    onEnded?: any;
    onEndedCapture?: any;
    onLoadedData?: any;
    onLoadedDataCapture?: any;
    onLoadedMetadata?: any;
    onLoadedMetadataCapture?: any;
    onLoadStart?: any;
    onLoadStartCapture?: any;
    onPause?: any;
    onPauseCapture?: any;
    onPlay?: any;
    onPlayCapture?: any;
    onPlaying?: any;
    onPlayingCapture?: any;
    onProgress?: any;
    onProgressCapture?: any;
    onRateChange?: any;
    onRateChangeCapture?: any;
    onSeeked?: any;
    onSeekedCapture?: any;
    onSeeking?: any;
    onSeekingCapture?: any;
    onStalled?: any;
    onStalledCapture?: any;
    onSuspend?: any;
    onSuspendCapture?: any;
    onTimeUpdate?: any;
    onTimeUpdateCapture?: any;
    onVolumeChange?: any;
    onVolumeChangeCapture?: any;
    onWaiting?: any;
    onWaitingCapture?: any;
    onAuxClick?: any;
    onAuxClickCapture?: any;
    onClick?: any;
    onClickCapture?: any;
    onContextMenu?: any;
    onContextMenuCapture?: any;
    onDoubleClick?: any;
    onDoubleClickCapture?: any;
    onDrag?: any;
    onDragCapture?: any;
    onDragEnd?: any;
    onDragEndCapture?: any;
    onDragEnter?: any;
    onDragEnterCapture?: any;
    onDragExit?: any;
    onDragExitCapture?: any;
    onDragLeave?: any;
    onDragLeaveCapture?: any;
    onDragOver?: any;
    onDragOverCapture?: any;
    onDragStart?: any;
    onDragStartCapture?: any;
    onDrop?: any;
    onDropCapture?: any;
    onMouseDown?: any;
    onMouseDownCapture?: any;
    onMouseEnter?: any;
    onMouseEnterCapture?: any;
    onMouseLeave?: any;
    onMouseLeaveCapture?: any;
    onMouseMove?: any;
    onMouseMoveCapture?: any;
    onMouseOut?: any;
    onMouseOutCapture?: any;
    onMouseOver?: any;
    onMouseOverCapture?: any;
    onMouseUp?: any;
    onMouseUpCapture?: any;
    onSelect?: any;
    onSelectCapture?: any;
    onTouchCancel?: any;
    onTouchCancelCapture?: any;
    onTouchEnd?: any;
    onTouchEndCapture?: any;
    onTouchMove?: any;
    onTouchMoveCapture?: any;
    onTouchStart?: any;
    onTouchStartCapture?: any;
    onPointerDown?: any;
    onPointerDownCapture?: any;
    onPointerMove?: any;
    onPointerMoveCapture?: any;
    onPointerUp?: any;
    onPointerUpCapture?: any;
    onPointerCancel?: any;
    onPointerCancelCapture?: any;
    onPointerEnter?: any;
    onPointerEnterCapture?: any;
    onPointerLeave?: any;
    onPointerLeaveCapture?: any;
    onPointerOver?: any;
    onPointerOverCapture?: any;
    onPointerOut?: any;
    onPointerOutCapture?: any;
    onGotPointerCapture?: any;
    onGotPointerCaptureCapture?: any;
    onLostPointerCapture?: any;
    onLostPointerCaptureCapture?: any;
    onScroll?: any;
    onScrollCapture?: any;
    onWheel?: any;
    onWheelCapture?: any;
    onAnimationStart?: any;
    onAnimationStartCapture?: any;
    onAnimationEnd?: any;
    onAnimationEndCapture?: any;
    onAnimationIteration?: any;
    onAnimationIterationCapture?: any;
    onTransitionEnd?: any;
    onTransitionEndCapture?: any;
  }
  export type Booleanish = boolean | "true" | "false";
  export type HTMLAttributeReferrerPolicy = "" | "no-referrer" | "no-referrer-when-downgrade" | "origin" | "origin-when-cross-origin" | "same-origin" | "strict-origin" | "strict-origin-when-cross-origin" | "unsafe-url";
  export type HTMLAttributeAnchorTarget = "_self" | "_blank" | "_parent" | "_top";
}

declare module "react-dom/client" {
  export function createRoot(container: any): { render: (element: any) => void };
}

declare module "react/jsx-runtime" {
  export const jsx: any;
  export const jsxs: any;
  export const Fragment: any;
}

declare module "motion/react" {
  export const motion: any;
  export const AnimatePresence: any;
}

declare module "lucide-react" {
  export const ArrowLeft: any;
  export const MapPin: any;
  export const Phone: any;
  export const Edit2: any;
  export const Camera: any;
  export const LogOut: any;
  export const User: any;
  export const UserIcon: any;
  export const Settings: any;
  export const Moon: any;
  export const Sun: any;
  export const Star: any;
  export const Wallet: any;
  export const Wrench: any;
  export const LogIn: any;
  export const UserPlus: any;
  export const Eye: any;
  export const EyeOff: any;
  export const CheckCircle: any;
  export const Calendar: any;
  export const Clock: any;
  export const Send: any;
  export const Coins: any;
  export const Check: any;
  export const AlertCircle: any;
  export const Search: any;
  export const Zap: any;
  export const Droplet: any;
  export const GraduationCap: any;
  export const Hammer: any;
  export const Home: any;
  export const Bookmark: any;
  export const MessageSquare: any;
  export const Briefcase: any;
  export const Paintbrush: any;
  export const Sparkles: any;
  export const Leaf: any;
  export const CheckCircle2: any;
  export const ArrowDownToLine: any;
  export const Upload: any;
  export const IdCard: any;
  export const FileCheck: any;
  export const Navigation: any;
  export const Loader2: any;
  export const XCircle: any;
  export const Smartphone: any;
  export const CreditCard: any;
  export const Building2: any;
  export const Building: any;
  export const Loader: any;
  export const ChevronDown: any;
  export const ChevronUp: any;
  export const Plus: any;
  export const Minus: any;
  export const Trash2: any;
  export const Receipt: any;
  export const TrendingUp: any;
  export const TrendingDown: any;
  export const DollarSign: any;
  export const RefreshCw: any;
  export const EyeSlash: any;
  export const History: any;
  export const BadgeCheck: any;
  export const MessageCircle: any;
}

declare module "sonner" {
  export const toast: {
    (message: any): void;
    success: (message: any) => void;
    error: (message: any) => void;
  };
}

declare module "./styles/index.css" {
  // CSS module
}

declare module "*.css" {
  const content: any;
  export default content;
}

declare global {
  namespace React {
    type FormEvent<T = Element> = any;
    type ChangeEvent<T = Element> = any;
  }
}

declare module "npm:hono" {
  export class Hono {
    constructor();
    use(path: string, handler: any): void;
    get(path: string, handler: any): void;
    post(path: string, handler: any): void;
    put(path: string, handler: any): void;
    delete(path: string, handler: any): void;
    route(path: string, router: any): void;
    fetch: any;
  }
}

declare module "npm:hono/cors" {
  export function cors(options?: any): any;
}

declare module "npm:hono/logger" {
  export function logger(options?: any): any;
}

declare module "npm:@supabase/supabase-js@2" {
  export function createClient(url: string, key: string): any;
}

declare module "@supabase/supabase-js" {
  export function createClient(url: string, key: string): any;
}

declare module "../../utils/supabase/info" {
  export const projectId: string;
  export const publicAnonKey: string;
}

declare module "*.tsx" {
  const content: any;
  export default content;
}

declare module "jsr:@supabase/supabase-js@2.49.8" {
  export function createClient(url: string, key: string): any;
}

declare const Deno: {
  env: {
    get(key: string): string | undefined;
  };
  serve(handler: any): void;
};

declare module "vite" {
  export function defineConfig(config: any): any;
}

declare module "@tailwindcss/vite" {
  const tailwindcss: any;
  export default tailwindcss;
}

declare module "@vitejs/plugin-react" {
  const react: any;
  export default react;
}

declare module "figma:*" {
  const content: any;
  export default content;
}