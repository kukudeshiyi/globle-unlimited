import '@testing-library/jest-dom';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { createRef } from 'react';
import type { GlobeMethods } from 'react-globe.gl';
import type { Country } from '../lib/country';
import List from './List';

// CRA's Jest setup cannot load the ES modules used by the globe and clue colors.
jest.mock('../util/colour', () => ({ getColour: () => 'red' }));
jest.mock('../util/globe', () => ({ findCentre: jest.fn(), turnGlobe: jest.fn() }));

const countries: Country[] = require('../data/country_data.json').features;
const canada = { ...countries.find(country => country.properties.NAME === 'Canada')!, proximity: 1500 };
const globeRef = createRef<GlobeMethods>() as React.MutableRefObject<GlobeMethods>;

it('loads the local flag once a guess appears and keeps the country button visible if the image fails', () => {
    const { rerender } = render(<List guesses={[]} win={false} globeRef={globeRef} />);
    expect(screen.queryByAltText('')).not.toBeInTheDocument();

    rerender(<List guesses={[canada]} win={false} globeRef={globeRef} />);
    const country = screen.getByRole('button', { name: 'Locate Canada on globe' });
    const flag = within(country).getByAltText('');
    expect(flag).toHaveAttribute('src', '/flags/ca.svg');
    expect(flag.compareDocumentPosition(within(country).getByText('Canada')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    fireEvent.error(flag);
    expect(flag).not.toBeVisible();
    expect(country).toBeVisible();
    expect(country).toHaveTextContent('Canada');
});

it('labels the list with the visible guess count without adding a heading', () => {
    const mexico = { ...countries.find(country => country.properties.NAME === 'Mexico')!, proximity: 2500 };
    const { rerender } = render(<List guesses={[canada]} win={false} globeRef={globeRef} />);
    expect(screen.getByRole('list', { name: 'Your guesses 1' })).toBeInTheDocument();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();

    rerender(<List guesses={[canada, mexico]} win={false} globeRef={globeRef} />);
    const list = screen.getByRole('list', { name: 'Your guesses 2' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
});
