import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#D9CBB7] bg-[#EDE4D5]/55">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#C66B58]" />
              <span className="font-serif text-xl font-semibold text-[#263D32]">
                Paths Crossed
              </span>
            </div>
            <p className="mt-2 max-w-md text-sm text-[#6E6A60]">
              Inspired by Red String Theory — tracing the quiet intersections of place
              and time before two strangers ever knew each other&apos;s names.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-[#6E6A60]">
            <Link to="/results/demo" className="hover:text-[#263D32] transition">
              Live Demo
            </Link>
            <Link to="/connect" className="hover:text-[#263D32] transition">
              Create Connection
            </Link>
            <Link to="/paths" className="hover:text-[#263D32] transition">
              My Life Paths
            </Link>
            <Link to="/auth" className="hover:text-[#263D32] transition">
              Sign In
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-[#D9CBB7] pt-6 text-xs text-[#6E6A60] sm:flex-row sm:items-center sm:justify-between">
          <p>Built for PS01 — Paths Crossed · Red String Theory</p>
          <p>Privacy-first location matching · OpenStreetMap &amp; Leaflet</p>
        </div>
      </div>
    </footer>
  );
};
