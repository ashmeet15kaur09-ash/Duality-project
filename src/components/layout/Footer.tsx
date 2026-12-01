import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#30213F] bg-[#21172F] text-[#E8DDF2]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#C86B7E]" />
              <span className="font-serif text-2xl font-semibold text-[#FFF9FC]">
                Paths Crossed
              </span>
            </div>
            <p className="mt-2.5 max-w-md text-sm text-[#C7B5D9]">
              Inspired by Red String Theory — tracing the invisible intersections of place
              and time before two strangers ever knew each other&apos;s names.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-[#C7B5D9]">
            <Link to="/results/demo" className="hover:text-[#FFF9FC] transition">
              Discover Demo
            </Link>
            <Link to="/connect" className="hover:text-[#FFF9FC] transition">
              Create Connection
            </Link>
            <Link to="/paths" className="hover:text-[#FFF9FC] transition">
              My Paths
            </Link>
            <Link to="/auth" className="hover:text-[#FFF9FC] transition">
              Begin Your Story
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[#30213F] pt-6 text-xs text-[#C7B5D9]/80 sm:flex-row sm:items-center sm:justify-between">
          <p>Built for PS01 — Paths Crossed · Red String Theory</p>
          <p>Privacy-first location matching · OpenStreetMap &amp; Leaflet</p>
        </div>
      </div>
    </footer>
  );
};
