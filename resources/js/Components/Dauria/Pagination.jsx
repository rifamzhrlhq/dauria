import { Link } from '@inertiajs/react';

export default function Pagination({ links = [] }) {
    if (!links || links.length <= 3) {
        return null;
    }

    return (
        <nav className="mt-6 flex flex-wrap items-center justify-end gap-1.5">
            {links.map((link, index) => {
                const label = link.label
                    .replace('&laquo; Previous', '← Sebelumnya')
                    .replace('Next &raquo;', 'Berikutnya →');

                if (!link.url) {
                    return (
                        <span
                            key={index}
                            className="rounded-lg border border-gray-100 bg-white px-3 py-1.5 text-xs text-gray-300"
                            dangerouslySetInnerHTML={{ __html: label }}
                        />
                    );
                }

                return (
                    <Link
                        key={index}
                        href={link.url}
                        preserveScroll
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                            link.active
                                ? 'border-dauria-pine bg-dauria-pine text-white'
                                : 'border-gray-200 bg-white text-gray-600 hover:border-dauria-sage hover:text-dauria-pine'
                        }`}
                        dangerouslySetInnerHTML={{ __html: label }}
                    />
                );
            })}
        </nav>
    );
}