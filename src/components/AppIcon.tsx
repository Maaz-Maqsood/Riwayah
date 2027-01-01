import type { StyleProp, ViewStyle } from 'react-native';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import BookCopy from 'lucide-react-native/icons/book-copy';
import BookOpen from 'lucide-react-native/icons/book-open';
import Bookmark from 'lucide-react-native/icons/bookmark';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Check from 'lucide-react-native/icons/check';
import CircleAlert from 'lucide-react-native/icons/circle-alert';
import Copy from 'lucide-react-native/icons/copy';
import Download from 'lucide-react-native/icons/download';
import Folder from 'lucide-react-native/icons/folder';
import FolderPlus from 'lucide-react-native/icons/folder-plus';
import Info from 'lucide-react-native/icons/info';
import Image from 'lucide-react-native/icons/image';
import Languages from 'lucide-react-native/icons/languages';
import Library from 'lucide-react-native/icons/library';
import Mail from 'lucide-react-native/icons/mail';
import Moon from 'lucide-react-native/icons/moon';
import Search from 'lucide-react-native/icons/search';
import Settings from 'lucide-react-native/icons/settings';
import Share2 from 'lucide-react-native/icons/share-2';
import Sparkles from 'lucide-react-native/icons/sparkles';
import Sun from 'lucide-react-native/icons/sun';
import Trash2 from 'lucide-react-native/icons/trash-2';
import X from 'lucide-react-native/icons/x';

const icons = {
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  'book-copy': BookCopy,
  'book-open': BookOpen,
  bookmark: Bookmark,
  'chevron-down': ChevronDown,
  'chevron-right': ChevronRight,
  check: Check,
  'circle-alert': CircleAlert,
  copy: Copy,
  download: Download,
  folder: Folder,
  'folder-plus': FolderPlus,
  info: Info,
  image: Image,
  languages: Languages,
  library: Library,
  mail: Mail,
  moon: Moon,
  search: Search,
  settings: Settings,
  share: Share2,
  sparkles: Sparkles,
  sun: Sun,
  trash: Trash2,
  close: X,
};

export type AppIconName = keyof typeof icons;

export function AppIcon({
  name,
  size = 18,
  color,
  fill = 'none',
  strokeWidth = 1.8,
  style,
}: {
  name: AppIconName;
  size?: number;
  color: string;
  fill?: string;
  strokeWidth?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const Icon = icons[name];
  return (
    <Icon
      size={size}
      color={color}
      fill={fill}
      strokeWidth={strokeWidth}
      style={style}
    />
  );
}
