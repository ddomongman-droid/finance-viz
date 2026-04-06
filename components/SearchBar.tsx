'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Fuse from 'fuse.js';
import type { Corp } from '@/lib/types';

interface Props {
  corps: Corp[];
}

export default function SearchBar({ corps }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Corp[]>([]);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(-1);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const fuse = useRef(
    new Fuse(corps, {
      keys: ['corp_name', 'corp_eng_name'],
      threshold: 0.35,
      includeScore: true,
      minMatchCharLength: 1,
    })
  );

  useEffect(() => {
    fuse.current = new Fuse(corps, {
      keys: ['corp_name', 'corp_eng_name'],
      threshold: 0.35,
      includeScore: true,
      minMatchCharLength: 1,
    });
  }, [corps]);

  const search = useCallback(
    (value: string) => {
      if (!value.trim()) {
        setResults([]);
        setOpen(false);
        return;
      }
      const res = fuse.current.search(value, { limit: 10 });
      setResults(res.map((r) => r.item));
      setOpen(true);
      setSelected(-1);
    },
    []
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    search(e.target.value);
  };

  const handleSelect = (corp: Corp) => {
    setQuery(corp.corp_name);
    setOpen(false);
    router.push(`/company/${corp.corp_code}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelected((s) => Math.min(s + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelected((s) => Math.max(s - 1, -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selected >= 0 && results[selected]) {
        handleSelect(results[selected]);
      } else if (results.length > 0) {
        handleSelect(results[0]);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  useEffect(() => {
    if (selected >= 0 && listRef.current) {
      const item = listRef.current.children[selected] as HTMLElement;
      item?.scrollIntoView({ block: 'nearest' });
    }
  }, [selected]);

  return (
    <div className="relative w-full max-w-2xl">
      <div className="relative">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => query && results.length > 0 && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder="회사명을 입력하세요 (예: 삼성전자, 카카오...)"
          className="w-full pl-12 pr-4 py-4 text-lg rounded-2xl border-2 border-gray-200 bg-white shadow-sm
            focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100
            transition-all duration-200"
          autoComplete="off"
          aria-label="회사 검색"
          aria-autocomplete="list"
          aria-expanded={open}
        />
        {query && (
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => { setQuery(''); setResults([]); setOpen(false); inputRef.current?.focus(); }}
            className="absolute inset-y-0 right-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="검색어 지우기"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {open && results.length > 0 && (
        <ul
          ref={listRef}
          className="absolute z-50 w-full mt-2 bg-white rounded-2xl border border-gray-100 shadow-xl overflow-hidden max-h-80 overflow-y-auto"
          role="listbox"
        >
          {results.map((corp, i) => (
            <li
              key={corp.corp_code}
              role="option"
              aria-selected={i === selected}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleSelect(corp)}
              onMouseEnter={() => setSelected(i)}
              className={`flex items-center justify-between px-5 py-3 cursor-pointer transition-colors
                ${i === selected ? 'bg-blue-50' : 'hover:bg-gray-50'}
                ${i > 0 ? 'border-t border-gray-50' : ''}`}
            >
              <div className="flex flex-col">
                <span className="font-semibold text-gray-900">{corp.corp_name}</span>
                {corp.corp_eng_name && (
                  <span className="text-xs text-gray-400 mt-0.5">{corp.corp_eng_name}</span>
                )}
              </div>
              <div className="flex items-center gap-2 ml-4 shrink-0">
                {corp.stock_code && (
                  <span className="text-xs font-mono bg-blue-50 text-blue-600 px-2 py-0.5 rounded-md">
                    {corp.stock_code}
                  </span>
                )}
                <span className="text-xs font-mono text-gray-400">{corp.corp_code}</span>
              </div>
            </li>
          ))}
        </ul>
      )}

      {open && results.length === 0 && query.trim() && (
        <div className="absolute z-50 w-full mt-2 bg-white rounded-2xl border border-gray-100 shadow-xl px-5 py-4 text-gray-500 text-sm">
          &quot;{query}&quot;에 해당하는 회사가 없습니다.
        </div>
      )}
    </div>
  );
}
