import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#191923]/8 bg-[#FFFDFD]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#C91F3D]" />
              <span className="font-serif text-xl font-semibold text-[#191923]">
                Paths Crossed
              </span>
            </div>
            <p className="mt-2 max-w-md text-sm text-[#777783]">
              Inspired by the Red String Theory — tracing the invisible intersections of
              place and time before two strangers ever knew each other&apos;s names.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-[#777783]">
            <Link to="/results/demo" className="hover:text-[#C91F3D] transition">
              Live Demo
            </Link>
            <Link to="/connect" className="hover:text-[#C91F3D] transition">
              Create Connection
            </Link>
            <Link to="/paths" className="hover:text-[#C91F3D] transition">
              My Life Paths
            </Link>
            <Link to="/auth" className="hover:text-[#C91F3D] transition">
              Sign In
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-[#191923]/8 pt-6 text-xs text-[#777783] sm:flex-row sm:items-center sm:justify-between">
          <p>Built for PS01 — Paths Crossed · Red String Theory</p>
          <p>Privacy-first location matching · OpenStreetMap &amp; Leaflet</p>
        </div>
      </div>
    </footer>
  );
};
