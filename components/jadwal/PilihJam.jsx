// Pilihan jam: tabel jam × capster di desktop, grid jam per capster di HP.

function TombolJam({ capster, time, tersedia, dipilih, terkunci, onPilih, besar }) {
    const status = dipilih ? 'Dipilih' : tersedia ? 'Kosong' : 'Terisi';
    const gaya = dipilih
        ? 'border-brass bg-brass text-ink'
        : tersedia
            ? 'border-line-2 text-cream enabled:hover:border-brass'
            : 'border-transparent bg-ink-2 text-dim';
    return (
        <button
            type="button"
            disabled={!tersedia || terkunci}
            aria-pressed={dipilih}
            aria-label={`${time}, ${capster.name}, ${status}`}
            onClick={() => onPilih(capster.id, time)}
            className={`flex min-h-12 w-full flex-col items-center justify-center rounded border px-2 text-sm motion-safe:transition-colors motion-safe:duration-200 ${gaya}`}
        >
            {besar && <span className="text-base font-bold">{time}</span>}
            <span className={dipilih ? 'font-bold' : ''}>{status}</span>
        </button>
    );
}

export default function PilihJam({ capsters, slots, jam, pilihan, capsterHp, onCapsterHp, onPilih, terkunci }) {
    const tombol = (capster, time, besar) => (
        <TombolJam
            key={time}
            besar={besar}
            capster={capster}
            time={time}
            tersedia={!!slots[capster.id]?.find((s) => s.time === time)?.available}
            dipilih={pilihan?.capster_id === capster.id && pilihan.time === time}
            terkunci={terkunci}
            onPilih={onPilih}
        />
    );
    const aktif = capsters.find((c) => c.id === capsterHp) ?? capsters[0];

    return (
        <>
            <div className="md:hidden">
                <div role="group" aria-label="Pilih capster" className="flex flex-wrap gap-2">
                    {capsters.map((c) => (
                        <button
                            key={c.id}
                            type="button"
                            aria-pressed={c.id === aktif.id}
                            onClick={() => onCapsterHp(c.id)}
                            className={`min-h-11 rounded border px-4 text-sm font-bold ${c.id === aktif.id ? 'border-cream bg-cream text-ink' : 'border-line-2 text-mute'}`}
                        >
                            {c.name}
                        </button>
                    ))}
                </div>
                <p className="mt-3 text-sm text-mute">{aktif.specialty}</p>
                <div className="mt-4 grid grid-cols-3 gap-2">
                    {jam.map((time) => tombol(aktif, time, true))}
                </div>
            </div>

            <table className="hidden w-full table-fixed border-collapse md:table">
                <caption className="sr-only">Jam kosong tiap capster</caption>
                <thead>
                    <tr className="border-b border-line-2 text-left align-bottom">
                        <th scope="col" className="label w-20 pb-3 text-mute">Jam</th>
                        {capsters.map((c) => (
                            <th key={c.id} scope="col" className="px-1 pb-3 font-normal">
                                <span className="block font-bold">{c.name}</span>
                                <span className="block text-sm text-mute">{c.specialty}</span>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {jam.map((time) => (
                        <tr key={time} className="border-b border-line">
                            <th scope="row" className="text-left font-bold">{time}</th>
                            {capsters.map((c) => <td key={c.id} className="p-1">{tombol(c, time)}</td>)}
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    );
}
