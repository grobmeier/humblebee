/*
 * Copyright 2026 Grobmeier Solutions GmbH. All Rights Reserved.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChartNoAxesColumn, ChevronsLeft, ChevronsRight, Clock, Folder, Menu, Settings } from "lucide-react";
import { type Language, translations } from "../dashboard/translations";
import { HumbleBeeLogo } from "./HumbleBeeLogo";

const destinations = [
  { page: "dashboard", Icon: Clock },
  { page: "reports", Icon: ChartNoAxesColumn },
  { page: "projects", Icon: Folder }
] as const;

export type AppPage = (typeof destinations)[number]["page"] | "settings";

type Props = {
  activePage: AppPage;
  children: ReactNode;
  language: Language;
};

const copy = {
  de: {
    navigation: "Hauptnavigation", menu: "Menü", skip: "Zum Inhalt", settings: "Einstellungen",
    collapse: "Seitenleiste einklappen", expand: "Seitenleiste ausklappen"
  },
  en: {
    navigation: "Primary navigation", menu: "Menu", skip: "Skip to content", settings: "Settings",
    collapse: "Collapse sidebar", expand: "Expand sidebar"
  }
};

export function WorkspaceShell({ activePage, children, language }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const previousPage = useRef(activePage);
  const t = translations[language];
  const labels = copy[language];
  const toggleLabel = sidebarCollapsed ? labels.expand : labels.collapse;
  const ToggleIcon = sidebarCollapsed ? ChevronsRight : ChevronsLeft;

  useEffect(() => {
    if (previousPage.current !== activePage) {
      previousPage.current = activePage;
      setMenuOpen(false);
      heading.current?.focus();
    }
  }, [activePage]);

  function destinationLink(page: AppPage, label: string, Icon: typeof Settings) {
    return (
      <a key={page} href={`#${page}`} aria-current={page === activePage ? "page" : undefined}
        aria-label={label} title={sidebarCollapsed ? label : undefined}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          setMenuOpen(false);
          if (page === activePage) heading.current?.focus();
        }}>
        <Icon size={18} aria-hidden="true" />
        <span className="workspace-nav-label">{label}</span>
      </a>
    );
  }

  return (
    <div className="app-shell" data-sidebar-collapsed={sidebarCollapsed}>
      <a className="workspace-skip hide-print" href="#workspace-heading" onClick={(event) => {
        event.preventDefault();
        heading.current?.focus();
      }}>{labels.skip}</a>
      <aside className="workspace-sidebar hide-print" onKeyDown={(event) => {
        if (event.key === "Escape" && menuOpen && menuButton.current?.getClientRects().length) {
          setMenuOpen(false);
          menuButton.current.focus();
        }
      }}>
        <div className="workspace-brand">
          <span className="brand-mark" aria-hidden="true"><HumbleBeeLogo /></span>
          <strong className="workspace-brand-name">HumbleBee</strong>
          <button className="workspace-sidebar-toggle" type="button" aria-label={toggleLabel} title={toggleLabel}
            aria-expanded={!sidebarCollapsed} aria-controls="workspace-sidebar-body"
            onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}>
            <ToggleIcon size={18} aria-hidden="true" />
          </button>
          <button className="workspace-menu" type="button" ref={menuButton}
            aria-expanded={menuOpen} aria-controls="workspace-sidebar-body"
            onClick={() => setMenuOpen((open) => !open)}>
            <Menu size={18} aria-hidden="true" /> {labels.menu}
          </button>
        </div>
        <div className="workspace-sidebar-body" id="workspace-sidebar-body" data-open={menuOpen}>
          <nav className="workspace-nav" aria-label={labels.navigation}>
            <div className="workspace-destinations">
              {destinations.map(({ page, Icon }) => destinationLink(page, t.nav[page], Icon))}
            </div>
            <div className="workspace-utilities">
              {destinationLink("settings", labels.settings, Settings)}
            </div>
          </nav>
        </div>
      </aside>
      <main className="content">
        <h1 className="workspace-heading hide-print" id="workspace-heading" tabIndex={-1} ref={heading}>
          {activePage === "settings" ? labels.settings : t.nav[activePage]}
        </h1>
        {children}
      </main>
    </div>
  );
}
