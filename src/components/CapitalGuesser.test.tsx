import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import type { Capital } from '../lib/capital';
import { capitals } from '../util/capitals';
import CapitalGuesser from './CapitalGuesser';

const city = (name: string) => capitals.find(capital => capital.city_ascii === name)!;
const paris = city('Paris');

function GameInput({ saved = [] }: { saved?: Capital[] }) {
    const [guesses, setGuesses] = useState(saved);
    return <CapitalGuesser answer={paris} guesses={guesses} won={guesses.some(guess => guess.id === paris.id)}
        onGuess={guess => setGuesses(previous => [...previous, guess])}/>;
}

function submit(value: string) {
    fireEvent.change(screen.getByRole('combobox'), { target: { value } });
    fireEvent.click(screen.getByRole('button', { name: 'Guess' }));
}

test('announces the count, original warmer/cooler wording and victory in a paragraph', () => {
    render(<GameInput/>);
    const status = screen.getByRole('status');
    expect(status.tagName).toBe('P');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(status).toHaveTextContent('Enter the name of any capital city to make your first guess!');
    submit('Tokyo');
    expect(status).toHaveTextContent('1 guess. Enter your next guess.');
    submit('London');
    expect(status).toHaveTextContent('2 guesses. London is warmer!');
    submit('Berlin');
    expect(status).toHaveTextContent('3 guesses. Berlin is cooler.');
    submit('Paris');
    expect(status).toHaveTextContent('4 guesses. The Mystery Capital is Paris!');
    expect(screen.getByRole('combobox')).toBeDisabled();
});

test('input errors temporarily replace the restored feedback without counting as guesses', () => {
    render(<GameInput saved={[city('Tokyo'), city('London')]}/>);
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('2 guesses. London is warmer!');
    submit('');
    expect(status).toHaveTextContent('Enter a capital city first.');
    submit('!!!');
    expect(status).toHaveTextContent('That name is not in the primary capital list.');
    submit('Londn');
    expect(status).toHaveTextContent('Did you mean London?');
    submit('London');
    expect(status).toHaveTextContent('Already guessed London.');
    submit('Paris');
    expect(status).toHaveTextContent('3 guesses. The Mystery Capital is Paris!');
});

test('a winning first guess uses the singular count', () => {
    render(<GameInput/>);
    submit('Paris');
    expect(screen.getByRole('status')).toHaveTextContent('1 guess. The Mystery Capital is Paris!');
});

test('equidistant guesses get a separate message', () => {
    const saved = [-1, 1].map((offset, index) => ({ ...paris, id: index, lng: paris.lng + offset }));
    render(<GameInput saved={saved}/>);
    expect(screen.getByRole('status')).toHaveTextContent('2 guesses. Same distance as your last guess.');
});
