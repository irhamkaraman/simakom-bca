import * as React from 'react';
import { createPortal } from 'react-dom';
import { Search, ChevronDown, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SelectOption {
    value: string | number;
    label: string;
    description?: string;
}

interface SearchableSelectProps {
    options: SelectOption[];
    value: string | number;
    onChange: (value: string) => void;
    placeholder?: string;
    searchPlaceholder?: string;
    noOptionsMessage?: string;
    className?: string;
    disabled?: boolean;
}

export function SearchableSelect({
    options,
    value,
    onChange,
    placeholder = 'Pilih opsi...',
    searchPlaceholder = 'Cari...',
    noOptionsMessage = 'Opsi tidak ditemukan',
    className,
    disabled = false,
}: SearchableSelectProps) {
    const [isOpen, setIsOpen] = React.useState(false);
    const [searchQuery, setSearchQuery] = React.useState('');
    const [dropdownStyle, setDropdownStyle] = React.useState<React.CSSProperties>({});
    const triggerRef = React.useRef<HTMLButtonElement>(null);
    const dropdownRef = React.useRef<HTMLDivElement>(null);

    // Selected option label
    const selectedOption = options.find((opt) => String(opt.value) === String(value));
    const displayLabel = selectedOption ? selectedOption.label : placeholder;

    // Filter options based on query
    const filteredOptions = React.useMemo(() => {
        if (!searchQuery.trim()) return options;
        const query = searchQuery.toLowerCase();
        return options.filter(
            (opt) =>
                opt.label.toLowerCase().includes(query) ||
                (opt.description && opt.description.toLowerCase().includes(query))
        );
    }, [options, searchQuery]);

    // Calculate dropdown position based on trigger button's bounding rect
    const updateDropdownPosition = React.useCallback(() => {
        if (!triggerRef.current) return;
        const rect = triggerRef.current.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        const dropdownMaxHeight = 288; // max-h-72 = 18rem = 288px
        const spaceBelow = viewportHeight - rect.bottom - 8;
        const spaceAbove = rect.top - 8;

        // Prefer opening below; fall back to above if not enough room
        const openAbove = spaceBelow < dropdownMaxHeight && spaceAbove > spaceBelow;

        setDropdownStyle(
            openAbove
                ? { bottom: '100%', marginBottom: '4px', top: 'auto' }
                : { top: '100%', marginTop: '4px', bottom: 'auto' }
        );
    }, []);

    const handleOpen = () => {
        if (disabled) return;
        updateDropdownPosition();
        setIsOpen((prev) => !prev);
    };

    // Handle select option click
    const handleSelectOption = (optValue: string | number) => {
        onChange(String(optValue));
        setIsOpen(false);
        setSearchQuery('');
    };

    // Close on click outside (both trigger and dropdown)
    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            const clickedTrigger = triggerRef.current?.contains(target);
            const clickedDropdown = dropdownRef.current?.contains(target);
            if (!clickedTrigger && !clickedDropdown) {
                setIsOpen(false);
                setSearchQuery('');
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            window.addEventListener('scroll', updateDropdownPosition, true);
            window.addEventListener('resize', updateDropdownPosition);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('scroll', updateDropdownPosition, true);
            window.removeEventListener('resize', updateDropdownPosition);
        };
    }, [isOpen, updateDropdownPosition]);

    const dropdownEl = (
        <div
            ref={dropdownRef}
            style={dropdownStyle}
            className={cn(
                'absolute left-0 w-full max-h-72 flex flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white p-1 shadow-xl dark:border-neutral-800 dark:bg-neutral-950 z-50',
                'animate-in fade-in-50 slide-in-from-top-1 duration-150 ease-out'
            )}
        >
            {/* Search Field */}
            <div className="relative flex items-center border-b border-neutral-100 p-2 dark:border-neutral-800 shrink-0">
                <Search className="absolute left-4 size-3.5 text-neutral-400" />
                <input
                    type="text"
                    placeholder={searchPlaceholder}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={cn(
                        'h-8 w-full rounded-md bg-neutral-50 pl-8 pr-3 text-xs outline-hidden transition-colors placeholder:text-neutral-400',
                        'focus:bg-white focus:ring-1 focus:ring-blue-500 dark:bg-neutral-900 dark:focus:bg-neutral-950'
                    )}
                    autoFocus
                />
            </div>

            {/* Options List */}
            <div className="flex-1 overflow-y-auto py-1 text-sm">
                {filteredOptions.length === 0 ? (
                    <div className="py-6 text-center text-xs text-neutral-400 dark:text-neutral-500">
                        {noOptionsMessage}
                    </div>
                ) : (
                    filteredOptions.map((opt) => {
                        const isSelected = String(opt.value) === String(value);
                        return (
                            <button
                                key={opt.value}
                                type="button"
                                onMouseDown={(e) => {
                                    // Use mousedown so it fires before the blur that closes the dropdown
                                    e.preventDefault();
                                    handleSelectOption(opt.value);
                                }}
                                className={cn(
                                    'flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-900 dark:hover:text-neutral-50',
                                    isSelected && 'bg-blue-50 text-blue-600 font-semibold dark:bg-blue-950/40 dark:text-blue-400'
                                )}
                            >
                                <div className="flex flex-col">
                                    <span>{opt.label}</span>
                                    {opt.description && (
                                        <span className="text-[10px] text-neutral-400 dark:text-neutral-500 mt-0.5 font-normal">
                                            {opt.description}
                                        </span>
                                    )}
                                </div>
                                {isSelected && <Check className="size-3.5 shrink-0 text-blue-600 dark:text-blue-400" />}
                            </button>
                        );
                    })
                )}
            </div>
        </div>
    );

    return (
        <div className={cn('relative w-full', className)}>
            {/* Trigger Button */}
            <button
                ref={triggerRef}
                type="button"
                disabled={disabled}
                onClick={handleOpen}
                className={cn(
                    'flex h-10 w-full items-center justify-between rounded-md border border-neutral-200 bg-background px-3 py-2 text-sm text-left shadow-sm outline-hidden transition-all',
                    'focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-neutral-800 dark:bg-neutral-950 dark:focus:ring-blue-900/30',
                    'disabled:cursor-not-allowed disabled:opacity-50',
                    isOpen && 'border-blue-500 ring-2 ring-blue-100 dark:ring-blue-900/30'
                )}
            >
                <span className={cn('block truncate', !selectedOption && 'text-neutral-400 dark:text-neutral-500')}>
                    {displayLabel}
                </span>
                <ChevronDown className={cn('size-4 shrink-0 text-neutral-400 transition-transform duration-200', isOpen && 'rotate-180')} />
            </button>

            {/* Dropdown rendered inline to stay inside Radix/Shadcn dialog focus scope */}
            {isOpen && dropdownEl}
        </div>
    );
}
