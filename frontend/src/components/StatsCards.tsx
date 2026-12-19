import { Book } from '@/types/book';

interface StatsCardsProps {
  books: Book[];
  loading: boolean;
}

export default function StatsCards({ books, loading }: StatsCardsProps) {
  const totalBooks = books.length;
  const availableBooks = books.filter((book) => book.available_copies > 0).length;
  const unavailableBooks = totalBooks - availableBooks;

  const totalCopies = books.reduce((sum, book) => sum + book.quantity, 0);
  const availableCopies = books.reduce((sum, book) => sum + book.available_copies,0);
  const borrowedCopies = totalCopies - availableCopies;

  const cards = [
    {
      title: 'Total Books',
      value: totalBooks,
      subtitle: `${totalCopies} total copies in library`,
      accent: 'border-l-blue-600',
      badgeBg: 'bg-blue-50 text-blue-700',
    },
    {
      title: 'Available Books',
      value: availableBooks,
      subtitle: `${availableCopies} copies ready to borrow`,
      accent: 'border-l-emerald-600',
      badgeBg: 'bg-emerald-50 text-emerald-700',
    },
    {
      title: 'Unavailable Books',
      value: unavailableBooks,
      subtitle: `${borrowedCopies} copies currently out`,
      accent: 'border-l-amber-500',
      badgeBg: 'bg-amber-50 text-amber-700',
    },
  ];

  return (
    <section
      aria-label="Library statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-3"
    >
      {cards.map((card) => (
        <div
          key={card.title}
          className={`rounded-xl border border-blue-100 border-l-4 ${card.accent} bg-white p-5 shadow-sm`}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600">
              {card.title}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${card.badgeBg}`}
            >
              Live
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {loading ? '...' : card.value}
          </p>
          <p className="mt-1 text-xs text-slate-500">{card.subtitle}</p>
        </div>
      ))}
    </section>
  );
}
