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

import { Newspaper } from "lucide-react";
import { type Language, translations } from "../dashboard/translations";
import { newsCopy } from "../news/copy";
import { DatabaseSwitchIcon, ImportIcon } from "./AppIcons";

type Props = {
  databasePath: string;
  language: Language;
  onDatabase: () => void;
  onImport: () => void;
  onLanguage: (language: Language) => void;
  onNews: () => void;
};

const copy = {
  de: { database: "Datenbank", language: "Sprache", german: "Deutsch", english: "Englisch", openNews: "Neuigkeiten öffnen", newsSource: "Verbindet mit timeandbill.de." },
  en: { database: "Database", language: "Language", german: "German", english: "English", openNews: "Open news", newsSource: "Connects to timeandbill.de." }
};

export function WorkspaceSettings({ databasePath, language, onDatabase, onImport, onLanguage, onNews }: Props) {
  const t = translations[language];
  const labels = copy[language];
  const databaseName = databasePath.split(/[\\/]/).pop() || databasePath;

  return (
    <div className="workspace-settings">
      <section className="workspace-settings-section" aria-labelledby="settings-database">
        <div>
          <h2 id="settings-database">{labels.database}</h2>
          <strong className="workspace-database-file">{databaseName}</strong>
          <code>{databasePath}</code>
        </div>
        <div className="workspace-settings-actions">
          <button type="button" onClick={onDatabase}><DatabaseSwitchIcon />{t.databasePage.switchButton}</button>
          <button type="button" onClick={onImport}><ImportIcon />{t.importPage.importButton}</button>
        </div>
      </section>
      <section className="workspace-settings-section" aria-labelledby="settings-language">
        <h2 id="settings-language">{labels.language}</h2>
        <div className="language-switch" role="group" aria-labelledby="settings-language">
          <button type="button" aria-pressed={language === "de"} onClick={() => onLanguage("de")}>{labels.german}</button>
          <button type="button" aria-pressed={language === "en"} onClick={() => onLanguage("en")}>{labels.english}</button>
        </div>
      </section>
      <section className="workspace-settings-section" aria-labelledby="settings-news">
        <div>
          <h2 id="settings-news">{newsCopy[language].title}</h2>
          <p id="settings-news-source">{labels.newsSource}</p>
        </div>
        <div className="workspace-settings-actions">
          <button type="button" aria-describedby="settings-news-source" onClick={onNews}>
            <Newspaper size={18} aria-hidden="true" />{labels.openNews}
          </button>
        </div>
      </section>
    </div>
  );
}
