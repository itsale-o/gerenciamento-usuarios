function normalizeValue(value) {
    return String(value ?? '')
        .trim()
        .toLocaleLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

export function filterRecords(records, searchTerm = '', filters = {}, searchField = '') {
    const query = normalizeValue(searchTerm);

    return records.filter((record) => {
        const searchableValues = searchField && searchField !== 'all'
            ? [record[searchField]]
            : Object.entries(record)
                .filter(([key]) => key !== 'id')
                .map(([, value]) => value);
        const matchesSearch = !query || searchableValues.some((value) => (
            normalizeValue(value).includes(query)
        ));
        const matchesFilters = Object.entries(filters).every(([key, value]) => (
            !value || normalizeValue(record[key]) === normalizeValue(value)
        ));

        return matchesSearch && matchesFilters;
    });
}
