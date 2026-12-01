import '@testing-library/jest-dom';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Country } from '../lib/country';
import Settings from '../pages/Settings';
import { answerName } from '../util/answer';
import Guesser from './Guesser';

// CRA's Jest setup does not transform the ES module behind the distance calculation.
// Browser checks exercise submission with the real calculation.
jest.mock('../util/distance', () => ({ polygonDistance: () => 100 }));

function GameInput() {
    const [guesses, setGuesses] = useState<Country[]>([]);
    return <>
        <Settings />
        <Guesser guesses={guesses} setGuesses={setGuesses}
            win={guesses.some(country => country.properties.NAME === answerName)} />
    </>;
}

function renderInput() {
    render(<GameInput />);
    const toggle = screen.getByRole('checkbox', { name: 'Country suggestions' });
    if ((toggle as HTMLInputElement).checked)
        userEvent.click(toggle);
    return { toggle, input: screen.getByLabelText('Your next country') };
}

function options() {
    return within(screen.getByRole('listbox')).getAllByRole('option').map(option => option.textContent);
}

test('the disabled preference keeps the plain country input', () => {
    const { input } = renderInput();
    userEvent.type(input, 'c');
    expect(input).toHaveAttribute('type', 'text');
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
});

test('matches a single letter in alphabetical order and narrows to the prefix regardless of case', () => {
    const { input, toggle } = renderInput();
    userEvent.click(toggle);
    userEvent.type(input, 'c');
    expect(options()).toEqual(['Cabo Verde', 'Cambodia', 'Cameroon', 'Canada', 'Central African Rep.']);
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(input).toHaveAttribute('aria-controls', screen.getByRole('listbox').id);
    userEvent.type(input, 'AM');
    expect(options()).toEqual(['Cambodia', 'Cameroon']);
});

test('adds local flag images only for displayed candidates', () => {
    const { input, toggle } = renderInput();
    const flagSources = () => Array.from(document.querySelectorAll('img[src^="/flags/"]'))
        .map(flag => flag.getAttribute('src'));
    expect(flagSources()).toEqual([]);
    userEvent.type(input, 'cam');
    expect(flagSources()).toEqual([]);
    userEvent.clear(input);
    userEvent.click(toggle);
    expect(flagSources()).toEqual([]);
    userEvent.type(input, 'cam');
    expect(flagSources()).toEqual(['/flags/kh.svg', '/flags/cm.svg']);
    expect(within(screen.getByRole('option', { name: 'Cambodia' })).getByAltText('')).toBeVisible();
    userEvent.type(input, 'e');
    expect(flagSources()).toEqual(['/flags/cm.svg']);
    userEvent.clear(input);
    expect(flagSources()).toEqual([]);
});

test('a failed flag image leaves the country name visible and selectable', () => {
    const { input, toggle } = renderInput();
    userEvent.click(toggle);
    userEvent.type(input, 'can');
    const option = screen.getByRole('option', { name: 'Canada' });
    const flag = within(option).getByAltText('');
    fireEvent.error(flag);
    expect(flag).not.toBeVisible();
    expect(option).toBeVisible();
    userEvent.click(option);
    expect(input).toHaveValue('Canada');
});

test('clears the list for blank or unmatched input', () => {
    const { input, toggle } = renderInput();
    userEvent.click(toggle);
    userEvent.type(input, 'cam');
    expect(screen.getByRole('listbox')).toBeVisible();
    userEvent.clear(input);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    userEvent.type(input, '   ');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    userEvent.type(input, 'zzzz');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(input).toHaveAttribute('aria-expanded', 'false');
});

test('a completed puzzle closes the list and disables the input', () => {
    const { input, toggle } = renderInput();
    userEvent.click(toggle);
    userEvent.type(input, answerName[0]);
    expect(screen.getByRole('listbox')).toBeVisible();
    fireEvent.change(input, { target: { value: answerName } });
    userEvent.click(screen.getByRole('button', { name: 'Enter' }));
    expect(input).toBeDisabled();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
});

test('clicking a candidate fills the input, then the submit button records the guess', () => {
    const { input, toggle } = renderInput();
    userEvent.click(toggle);
    userEvent.type(input, 'can');
    userEvent.click(screen.getByRole('option', { name: 'Canada' }));
    expect(input).toHaveValue('Canada');
    expect(input).toHaveFocus();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('make your first guess');
    userEvent.click(screen.getByRole('button', { name: 'Enter' }));
    expect(input).toHaveValue('');
    expect(screen.getByRole('status')).not.toHaveTextContent('make your first guess');
});

test('arrows announce the active option and Enter selects before it submits', () => {
    const { input, toggle } = renderInput();
    userEvent.click(toggle);
    userEvent.type(input, 'cam');
    expect(input).not.toHaveAttribute('aria-activedescendant');
    userEvent.type(input, '{arrowdown}{arrowdown}');
    const active = screen.getByRole('option', { name: 'Cameroon', selected: true });
    expect(input).toHaveAttribute('aria-activedescendant', active.id);
    userEvent.type(input, '{arrowup}{enter}');
    expect(input).toHaveValue('Cambodia');
    expect(input).toHaveFocus();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('make your first guess');
    userEvent.type(input, '{enter}');
    expect(input).toHaveValue('');
    expect(screen.getByRole('status')).not.toHaveTextContent('make your first guess');
});

test('Escape and leaving the input close the list without losing the text', () => {
    const { input, toggle } = renderInput();
    userEvent.click(toggle);
    userEvent.type(input, 'cam{esc}');
    expect(input).toHaveValue('cam');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    userEvent.type(input, 'e');
    expect(screen.getByRole('listbox')).toBeVisible();
    userEvent.tab();
    expect(input).toHaveValue('came');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('make your first guess');
});

test('typing again clears the highlight so Enter submits the typed country directly', () => {
    const { input, toggle } = renderInput();
    userEvent.click(toggle);
    userEvent.type(input, 'can{arrowdown}ada');
    expect(input).not.toHaveAttribute('aria-activedescendant');
    userEvent.type(input, '{enter}');
    expect(input).toHaveValue('');
    expect(screen.getByRole('status')).not.toHaveTextContent('make your first guess');
});

test('hand typed aliases still submit and duplicate guesses are rejected', () => {
    const { input, toggle } = renderInput();
    userEvent.click(toggle);
    const [alias, country] = answerName === 'Myanmar' ? ['Swaziland', 'Eswatini'] : ['Burma', 'Myanmar'];
    userEvent.type(input, `${alias}{enter}`);
    expect(screen.getByRole('status')).toHaveTextContent('1 guesses');
    userEvent.type(input, `${country}{enter}`);
    expect(screen.getByRole('status')).toHaveTextContent('Country already guessed');
});
