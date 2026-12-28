import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode
} from "react";
import { Dialog } from "../components/Drawer";
import { errorText } from "./desktopBridge";
import { useLanguage } from "./language";
import { useToast } from "./toast";
import { useWorkspace } from "./workspace";

export type Command = {
  id: string;
  title: string;
  group: string;
  /** Other words to find it by, such as its title in the other language. */
  keywords?: string;
  run: () => void | Promise<void>;
};

type Palette = {
  open: () => void;
  /** Commands of every mounted component that offers some. */
  registry: Map<string, Command[]>;
};

const PaletteContext = createContext<Palette | null>(null);

const IS_MAC = navigator.platform.startsWith("Mac");

export const shortcutText = (key: string) => (IS_MAC ? `⌘${key}` : `Ctrl+${key}`);

export const isShortcut = (event: KeyboardEvent, key: string) =>
  (IS_MAC ? event.metaKey : event.ctrlKey) &&
  !event.altKey &&
  !event.shiftKey &&
  event.key.toLowerCase() === key.toLowerCase();

export function CommandPaletteProvider({ children }: { children: ReactNode }) {
  const { setPanel } = useWorkspace();
  const [isOpen, setOpen] = useState(false);
  const [registry] = useState(() => new Map<string, Command[]>());

  const open = useCallback(() => {
    // Commands change what lies below a drawer, so the drawer makes way.
    setPanel(null);
    setOpen(true);
  }, [setPanel]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!isShortcut(event, "K")) return;
      event.preventDefault();
      if (isOpen) setOpen(false);
      else open();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, open]);

  const value = useMemo(() => ({ open, registry }), [open, registry]);
  return (
    <PaletteContext.Provider value={value}>
      {children}
      {isOpen ? (
        <CommandPalette commands={[...registry.values()].flat()} onClose={() => setOpen(false)} />
      ) : null}
    </PaletteContext.Provider>
  );
}

function usePalette(): Palette {
  const value = useContext(PaletteContext);
  if (!value) throw new Error("The command palette needs a CommandPaletteProvider above it.");
  return value;
}

export const useCommandPalette = (): Pick<Palette, "open"> => usePalette();

/** Offers commands while the calling component is mounted. */
export function useRegisterCommands(commands: Command[]) {
  const { registry } = usePalette();
  const id = useId();
  useEffect(() => {
    registry.set(id, commands);
  });
  useEffect(
    () => () => {
      registry.delete(id);
    },
    [registry, id]
  );
}

export type CommandGroup = { name: string; commands: Command[] };

/** Hangul syllables are split into their letters, so that a half-typed one matches already. */
const letters = (text: string) => text.toLowerCase().normalize("NFKD");

/**
 * Commands that contain every word of the query, the closest titles first. The groups keep
 * their order, so that each stays where the eye expects it.
 */
export function findCommands(commands: Command[], query: string): CommandGroup[] {
  const search = (text: string) => {
    const words = text.split(/\s+/).filter(Boolean);
    const rank = ({ title, keywords = "" }: Command) => {
      const name = letters(title);
      if (name.startsWith(words.join(" "))) return 3;
      if (words.every((word) => name.includes(word))) return 2;
      const all = `${name} ${letters(keywords)}`;
      return words.every((word) => all.includes(word)) ? 1 : 0;
    };
    return [...new Set(commands.map((command) => command.group))]
      .map((name) => ({
        name,
        commands: commands
          .filter((command) => command.group === name && rank(command) > 0)
          .sort((a, b) => rank(b) - rank(a))
      }))
      .filter((group) => group.commands.length > 0);
  };

  const typed = letters(query);
  const found = search(typed);
  // On the way to "테마" the input holds "템": its last letter belongs to the next syllable.
  return found.length === 0 && /[\u1100-\u11ff]$/.test(typed) ? search(typed.slice(0, -1)) : found;
}

function CommandPalette({ commands, onClose }: { commands: Command[]; onClose: () => void }) {
  const { t } = useLanguage();
  const { push } = useToast();
  const id = useId();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const groups = findCommands(commands, query);
  const visible = groups.flatMap((group) => group.commands);
  const activeId = visible[active] && `${id}-${active}`;

  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  const run = async (command: Command) => {
    onClose();
    try {
      await command.run();
    } catch (error) {
      push({
        tone: "error",
        title: t("명령을 실행하지 못했습니다", "The command failed"),
        description: `${command.title}: ${errorText(error)}`
      });
    }
  };

  const onKeyDown = (event: ReactKeyboardEvent) => {
    // The key that ends a Hangul syllable is reported twice, first while composing.
    if (event.nativeEvent.isComposing || visible.length === 0) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((active + step + visible.length) % visible.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      void run(visible[active]);
    }
  };

  const label = t("기능, 화면, 시장 검색", "Search commands, screens and markets");
  return (
    <Dialog className="palette" aria-label={t("기능 검색", "Command search")} onClose={onClose}>
      <input
        type="text"
        role="combobox"
        aria-expanded="true"
        aria-autocomplete="list"
        aria-controls={id}
        aria-activedescendant={activeId}
        aria-label={label}
        placeholder={label}
        spellCheck={false}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(0);
        }}
        onKeyDown={onKeyDown}
      />
      {/* The focus stays in the input while the mouse is used. */}
      <div
        id={id}
        role="listbox"
        aria-label={label}
        onMouseDown={(event) => event.preventDefault()}
      >
        {groups.map((group) => (
          <div key={group.name} role="group" aria-label={group.name}>
            <p aria-hidden="true">{group.name}</p>
            {group.commands.map((command) => {
              const index = visible.indexOf(command);
              return (
                <div
                  key={command.id}
                  id={`${id}-${index}`}
                  role="option"
                  aria-selected={index === active}
                  onPointerMove={() => setActive(index)}
                  onClick={() => void run(command)}
                >
                  {command.title}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <p role="status">
        {visible.length === 0 ? t("검색 결과가 없습니다.", "Nothing found.") : null}
      </p>
    </Dialog>
  );
}
