import { Button } from 'components/elements/Button';
import { Text } from 'components/elements/Text';
import { useTranslations } from 'hooks/useTranslations';
import { ListFilter } from 'lucide-react';

/**
 * Renders a filter summary.
 * @param selectedFilterCount total selected filter count.
 * @param clearFilter an action to clear any selected filter.
 */

function FilterSummary({
  selectedFilterCount,
  clearFilter,
}: {
  selectedFilterCount?: number;
  clearFilter?: () => void;
}) {
  const t = useTranslations();

  return (
    <div className="bg-secondary-3 lg:bg-primary flex items-center rounded-sm px-2 py-1 lg:px-0 lg:py-2">
      <ListFilter
        className="text-tertiary h-4 w-4"
        data-testid="filter-summary__icon"
      />
      <Text
        inline={true}
        className="text-primary lg:text-tertiary pl-2 text-sm"
        data-testid="filter-summary__title"
      >
        {t('filtersummary.title')}
      </Text>
      &nbsp;
      <Text
        inline={true}
        className="text-primary lg:text-tertiary text-sm"
        data-testid="filter-summary__selected-count"
      >
        ({selectedFilterCount})
      </Text>
      {!!selectedFilterCount && selectedFilterCount > 0 && (
        <Button
          className="text-hyperlink hidden border-0! bg-transparent! pl-2 text-sm lg:block"
          onClick={() => !!clearFilter && clearFilter()}
          data-testid="filter-summary__clear-btn"
        >
          {t('filtersummary.button.clear')}
        </Button>
      )}
    </div>
  );
}

export default FilterSummary;
