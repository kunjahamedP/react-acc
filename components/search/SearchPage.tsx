'use client';
import { SearchContentType } from 'models/search';
import { SearchParams } from 'models/searchParams';
import SearchSortItemInput, {
  SearchSortOrder,
} from 'models/searchSortInputItem';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { buildUrl } from 'services/urlService';
import SearchInput from './SearchInput';
import SearchResult from './SearchResult';

const SortCriteria: SearchSortItemInput[] = [
  {
    field: 'score',
    order: SearchSortOrder.DESCENDING,
    name: 'productsearchresult.sortcriteria.score.descending',
  },
  {
    field: 'popular',
    order: SearchSortOrder.ASCENDING,
    name: 'productsearchresult.sortcriteria.popular',
  },
  {
    field: 'price',
    order: SearchSortOrder.ASCENDING,
    name: 'productsearchresult.sortcriteria.price.ascending',
  },
  {
    field: 'price',
    order: SearchSortOrder.DESCENDING,
    name: 'productsearchresult.sortcriteria.price.descending',
  },
  {
    field: '_name',
    order: SearchSortOrder.ASCENDING,
    name: 'productsearchresult.sortcriteria.name.ascending',
  },
  {
    field: '_name',
    order: SearchSortOrder.DESCENDING,
    name: 'productsearchresult.sortcriteria.name.descending',
  },
];

/**
 * Represents the search result page.
 * @param result the initial search result to display
 * @returns
 */
function SearchPage({ result }: { result?: SearchContentType }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // Derive values from URL
  const textFromUrl = searchParams.get('q') || '';
  const activeTab = Number(searchParams.get('tab_index')) || 0;

  const [inputText, setInputText] = useState(textFromUrl);
  // Sync inputText with URL when URL changes
  useEffect(() => {
    setInputText(textFromUrl);
  }, [textFromUrl]);

  const hasFilter =
    !!searchParams.get('q') &&
    Object.keys(SearchParams.fromReadonlyURLSearchParams(searchParams)).length >
      2;

  return (
    <div className="container mx-auto min-h-[550px] px-5">
      <SearchInput
        id="searchPageInput"
        value={inputText}
        onChange={(value) => setInputText(value)}
        onEnterKeyDown={() =>
          router.push(
            buildUrl(
              pathname,
              searchParams,
              {
                q: inputText,
                tab_index: activeTab,
              },
              true
            )
          )
        }
      />
      <SearchResult
        result={result}
        hasFilter={hasFilter}
        sorts={SortCriteria}
      />
    </div>
  );
}

export default SearchPage;
