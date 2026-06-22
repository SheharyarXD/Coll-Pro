import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import { X, Check, ChevronsUpDown, PlusIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "../../contexts/LanguageContext";

type Primitive = string | number;
export type OptionRecord = Record<string, unknown>;

type NormalizedOption = {
  value: string; // always string for selection
  label: string; // what user sees
  raw: unknown;  // original object/primitive
};

interface MultiSelectProps {
  options: string[] | number[] | OptionRecord[];
  selected: string[];
  onChange: (selected: string[]) => void;

  placeholder?: string;
  searchPlaceholder?: string;
  showSelectAll?: boolean;

  onCreateNew?: (value: string) => void;

  /**
   * Search mode:
   * - local: filter provided options
   * - remote: fetch options via onSearch
   * - both: filter local options and merge with remote results
   */
  searchMode?: "local" | "remote" | "both";
  onSearch?: (
    query: string
  ) => Promise<string[] | number[] | OptionRecord[]> | string[] | number[] | OptionRecord[];
  searchDebounceMs?: number;
  minSearchLength?: number;
  loadingText?: string;
  noResultsText?: string;

  /**
   * For Record[] options:
   * - valueKey: which key to use as value (fallback auto-detect: id/value/key/uuid/code)
   * - labelKey: which key to use as label (fallback auto-detect: label/name/title/text)
   */
  valueKey?: string;
  labelKey?: string;

  /**
   * Optional custom getters (override everything)
   */
  getOptionValue?: (opt: string | number | OptionRecord) => string;
  getOptionLabel?: (opt: string | number | OptionRecord) => string;
  className?: string;
}

function isRecord(x: unknown): x is OptionRecord {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

function pickFirstKey(obj: OptionRecord, keys: string[]) {
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null) return obj[k];
  }
  return undefined;
}

function normalizeOptions(
    options: MultiSelectProps["options"],
    cfg: Pick<
        MultiSelectProps,
        "valueKey" | "labelKey" | "getOptionValue" | "getOptionLabel"
    >
): NormalizedOption[] {
  const { valueKey, labelKey, getOptionValue, getOptionLabel } = cfg;

  return (options ?? [])
      .map((opt): NormalizedOption | null => {
        // custom getters win
        if (getOptionValue || getOptionLabel) {
          const value = (getOptionValue ? getOptionValue(opt as any) : String(opt)).trim();
          const label = (getOptionLabel ? getOptionLabel(opt as any) : value).trim();
          if (!value) return null;
          return { value, label, raw: opt };
        }

        // primitive
        if (typeof opt === "string" || typeof opt === "number") {
          const v = String(opt);
          return { value: v, label: v, raw: opt };
        }

        // record
        if (isRecord(opt)) {
          const vRaw =
              (valueKey ? opt[valueKey] : undefined) ??
              pickFirstKey(opt, ["id", "value", "key", "uuid", "code"]);

          const lRaw =
              (labelKey ? opt[labelKey] : undefined) ??
              pickFirstKey(opt, ["label", "name", "title", "text"]);

          const value = vRaw !== undefined && vRaw !== null ? String(vRaw).trim() : "";
          const label =
              lRaw !== undefined && lRaw !== null
                  ? String(lRaw).trim()
                  : value || JSON.stringify(opt);

          if (!value) return null;
          return { value, label, raw: opt };
        }

        return null;
      })
      .filter(Boolean) as NormalizedOption[];
}

export function MultiSelect({
                              options,
                              selected,
                              onChange,
                              placeholder = "Select items...",
                              searchPlaceholder = "Search items...",
                              onCreateNew,
                              showSelectAll = false,
                              searchMode = "local",
                              onSearch,
                              searchDebounceMs = 300,
                              minSearchLength = 2,
                              loadingText = "Searching...",
                              noResultsText = "No results found.",
                              valueKey,
                              labelKey,
                              getOptionValue,
                              getOptionLabel,
                              className = '',
                            }: MultiSelectProps) {
                              const { t } = useLanguage();
  const [open, setOpen] = React.useState(false);
  const [inputValue, setInputValue] = React.useState("");
  const [remoteOptions, setRemoteOptions] = React.useState<
    string[] | number[] | OptionRecord[]
  >([]);
  const [isSearching, setIsSearching] = React.useState(false);
  const searchSeq = React.useRef(0);

  const normalized = React.useMemo(
      () =>
          normalizeOptions(options, { valueKey, labelKey, getOptionValue, getOptionLabel }),
      [options, valueKey, labelKey, getOptionValue, getOptionLabel]
  );

  const normalizedRemote = React.useMemo(
    () =>
      normalizeOptions(remoteOptions, {
        valueKey,
        labelKey,
        getOptionValue,
        getOptionLabel,
      }),
    [remoteOptions, valueKey, labelKey, getOptionValue, getOptionLabel]
  );

  // map value -> label (for badges)
  const labelByValue = React.useMemo(() => {
    const m = new Map<string, string>();
    normalized.forEach((o) => m.set(o.value, o.label));
    normalizedRemote.forEach((o) => m.set(o.value, o.label));
    return m;
  }, [normalized, normalizedRemote]);

  const query = inputValue.trim().toLowerCase();

  const localFiltered = React.useMemo(() => {
    if (searchMode === "remote") return [];
    if (!query) return normalized;
    return normalized.filter(
      (opt) =>
        opt.label.toLowerCase().includes(query) ||
        opt.value.toLowerCase().includes(query)
    );
  }, [normalized, query, searchMode]);

  const visibleOptions = React.useMemo(() => {
    if (searchMode === "local") return localFiltered;
    if (searchMode === "remote") return normalizedRemote;

    const merged = new Map<string, NormalizedOption>();
    localFiltered.forEach((o) => merged.set(o.value, o));
    normalizedRemote.forEach((o) => merged.set(o.value, o));
    return Array.from(merged.values());
  }, [localFiltered, normalizedRemote, searchMode]);

  const allValues = React.useMemo(
    () => visibleOptions.map((o) => o.value),
    [visibleOptions]
  );

  const canSearchRemote =
    (searchMode === "remote" || searchMode === "both") && typeof onSearch === "function";

  React.useEffect(() => {
    if (!canSearchRemote) return;
    if (query.length < minSearchLength) {
      setRemoteOptions([]);
      setIsSearching(false);
      return;
    }

    const seq = ++searchSeq.current;
    setIsSearching(true);
    const handle = window.setTimeout(async () => {
      try {
        const result = await onSearch(query);
        if (seq !== searchSeq.current) return;
        setRemoteOptions(result ?? []);
      } catch {
        if (seq !== searchSeq.current) return;
        setRemoteOptions([]);
      } finally {
        if (seq === searchSeq.current) setIsSearching(false);
      }
    }, searchDebounceMs);

    return () => window.clearTimeout(handle);
  }, [canSearchRemote, query, minSearchLength, onSearch, searchDebounceMs]);

  const handleSelect = (value: string) => {
    if (selected.includes(value)) onChange(selected.filter((v) => v !== value));
    else onChange([...selected, value]);
  };

  const isAllSelected = allValues.length > 0 && selected.length === allValues.length;

  const handleSelectAll = () => {
    onChange(isAllSelected ? [] : [...allValues]);
  };

  const handleCreateNew = () => {
    const v = inputValue.trim();
    if (!v) return;

    // must not already exist
    const existsInOptions = allValues.includes(v);
    const existsInSelected = selected.includes(v);
    if (existsInOptions || existsInSelected) return;

    onChange([...selected, v]);
    onCreateNew?.(v);
    setInputValue("");
  };

  const handleRemove = (value: string) => {
    onChange(selected.filter((v) => v !== value));
  };

  return (
      <div className={`space-y-2 ${className}`}>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" role="combobox" aria-expanded={open} className="w-full justify-between">
              {selected.length === 0
                  ? placeholder
                  : isAllSelected
                      ? "All selected"
                      : `${selected.length} selected`}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>

          <PopoverContent className="w-full p-0">
            <Command shouldFilter={false}>
              <CommandInput
                  placeholder={searchPlaceholder}
                  value={inputValue}
                  onValueChange={setInputValue}
              />

              <CommandEmpty>
                {isSearching ? (
                  <div className="p-2 text-muted-foreground text-sm">{loadingText}</div>
                ) : inputValue.trim() && onCreateNew ? (
                  <div className="p-2">
                    <Button
                      variant="ghost"
                      className="w-full justify-start"
                      onClick={handleCreateNew}
                    >
                      <PlusIcon className="mr-2 h-4 w-4" />
                      {t("button.label_create")}{inputValue.trim()}"
                    </Button>
                  </div>
                ) : (
                  <div className="p-2 text-muted-foreground text-sm">{noResultsText}</div>
                )}
              </CommandEmpty>

              <CommandGroup>
                {showSelectAll && visibleOptions.length > 0 && (
                    <CommandItem onSelect={handleSelectAll} className="font-medium border-b">
                      <Check className={cn("mr-2 h-4 w-4", isAllSelected ? "opacity-100" : "opacity-0")} />
                      {isAllSelected ? "Deselect All" : "Select All"}
                    </CommandItem>
                )}

                {visibleOptions.map((opt) => (
                    <CommandItem key={opt.value} onSelect={() => handleSelect(opt.value)}>
                      <Check
                          className={cn(
                              "mr-2 h-4 w-4",
                              selected.includes(opt.value) ? "opacity-100" : "opacity-0"
                          )}
                      />
                      {opt.label}
                    </CommandItem>
                ))}
              </CommandGroup>
            </Command>
          </PopoverContent>
        </Popover>

        {selected.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {selected.map((value) => (
                  <Badge key={value} variant="secondary" className="text-xs">
                    {labelByValue.get(value) ?? value}
                    <button
                        className="ml-1 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                        }}
                        onClick={() => handleRemove(value)}
                    >
                      <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                    </button>
                  </Badge>
              ))}
            </div>
        )}
      </div>
  );
}
