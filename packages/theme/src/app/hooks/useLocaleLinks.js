import {useHistorySelector} from '@docusaurus/theme-common';
import {useAlternatePageUtils} from '@docusaurus/theme-common/internal';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';

// The current page in every site language, keeping the query and the heading.
export default function useLocaleLinks() {
  const {
    i18n: {currentLocale, locales, localeConfigs},
  } = useDocusaurusContext();
  const {createUrl} = useAlternatePageUtils();
  const search = useHistorySelector((history) => history.location.search);
  const hash = useHistorySelector((history) => history.location.hash);
  return locales.map((locale) => ({
    locale,
    href: `${createUrl({locale, fullyQualified: false})}${search}${hash}`,
    label: localeConfigs[locale].label,
    lang: localeConfigs[locale].htmlLang,
    current: locale === currentLocale,
  }));
}
