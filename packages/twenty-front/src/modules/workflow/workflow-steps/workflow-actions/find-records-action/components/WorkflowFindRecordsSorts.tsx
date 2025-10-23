import { ActionButton } from '@/action-menu/actions/display/components/ActionButton';
import { type ObjectMetadataItem } from '@/object-metadata/types/ObjectMetadataItem';
import { filterSortableFieldMetadataItems } from '@/object-metadata/utils/filterSortableFieldMetadataItems';
import { type RecordSort } from '@/object-record/record-sort/types/RecordSort';
import { Select } from '@/ui/input/components/Select';
import styled from '@emotion/styled';
import { useLingui } from '@lingui/react/macro';
import { IconArrowsSort, useIcons } from 'twenty-ui/display';
import { Button, type SelectOption } from 'twenty-ui/input';
import { v4 as uuidv4 } from 'uuid';
import { ViewSortDirection } from '~/generated/graphql';

const StyledContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing(2)};
`;

const StyledSortItemContainer = styled.div`
  align-items: center;
  display: flex;
  gap: ${({ theme }) => theme.spacing(2)};
`;

const StyledButtonContainer = styled.div`
  align-items: center;
  display: flex;
`;

const StyledAddButtonContainer = styled.div`
  margin-top: ${({ theme }) => theme.spacing(1)};
`;

type WorkflowFindRecordsSortsProps = {
  sorts: RecordSort[];
  onChange: (sorts: RecordSort[]) => void;
  objectMetadataItem: ObjectMetadataItem;
  readonly: boolean;
};

export const WorkflowFindRecordsSorts = ({
  sorts,
  onChange,
  objectMetadataItem,
  readonly,
}: WorkflowFindRecordsSortsProps) => {
  const { t } = useLingui();
  const { getIcon } = useIcons();

  const sortableFields = objectMetadataItem.fields
    .filter(filterSortableFieldMetadataItems)
    .map((field) => ({
      Icon: getIcon(field.icon),
      label: field.label,
      value: field.id,
    }));

  const directionOptions: Array<SelectOption<ViewSortDirection>> = [
    {
      label: t`Ascending`,
      value: ViewSortDirection.ASC,
    },
    {
      label: t`Descending`,
      value: ViewSortDirection.DESC,
    },
  ];

  const handleAddSort = () => {
    if (readonly) {
      return;
    }

    const newSort: RecordSort = {
      id: uuidv4(),
      fieldMetadataId: '',
      direction: ViewSortDirection.ASC,
    };

    onChange([...sorts, newSort]);
  };

  const handleRemoveSort = (sortId: string) => {
    if (readonly) {
      return;
    }

    onChange(sorts.filter((sort) => sort.id !== sortId));
  };

  const handleFieldChange = (sortId: string, fieldMetadataId: string) => {
    if (readonly) {
      return;
    }

    onChange(
      sorts.map((sort) =>
        sort.id === sortId ? { ...sort, fieldMetadataId } : sort,
      ),
    );
  };

  const handleDirectionChange = (
    sortId: string,
    direction: ViewSortDirection,
  ) => {
    if (readonly) {
      return;
    }

    onChange(
      sorts.map((sort) => (sort.id === sortId ? { ...sort, direction } : sort)),
    );
  };

  return (
    <StyledContainer>
      {sorts.map((sort) => {
        return (
          <StyledSortItemContainer key={sort.id}>
            <Select
              dropdownId={`workflow-find-records-sort-field-${sort.id}`}
              fullWidth
              disabled={readonly}
              value={sort.fieldMetadataId}
              emptyOption={{ label: t`Select a field`, value: '' }}
              options={sortableFields}
              onChange={(value) => handleFieldChange(sort.id, value)}
              withSearchInput
            />

            <Select
              dropdownId={`workflow-find-records-sort-direction-${sort.id}`}
              fullWidth
              disabled={readonly}
              value={sort.direction}
              options={directionOptions}
              onChange={(value) =>
                handleDirectionChange(sort.id, value as ViewSortDirection)
              }
            />

            {!readonly && (
              <Button
                onClick={() => handleRemoveSort(sort.id)}
                Icon={getIcon('IconTrash')}
                disabled={readonly}
              />
            )}
          </StyledSortItemContainer>
        );
      })}

      {!readonly && (
        <StyledAddButtonContainer>
          <ActionButton
            onClick={handleAddSort}
            action={{
              Icon: IconArrowsSort,
              label: 'Add sort',
              shortLabel: 'Add sort',
              key: 'add-sort',
            }}
          />
        </StyledAddButtonContainer>
      )}
    </StyledContainer>
  );
};
