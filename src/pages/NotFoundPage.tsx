import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="mx-auto flex min-h-[72vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
      <span className="font-serif text-7xl font-semibold text-[#FCE8ED] [-webkit-text-stroke:1.5px_#C91F3D]">
        404
      </span>
      <h1 className="mt-4 font-serif text-3xl font-semibold text-[#191923]">
        This thread wandered off the map.
      </h1>
      <p className="mt-3 text-sm text-[#777783]">
        The page you are looking for doesn&apos;t exist or may have moved. Let&apos;s
        guide you back to familiar coordinates.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link to="/">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4" />
            Return Home
          </Button>
        </Link>
        <Link to="/results/demo">
          <Button>
            <Compass className="h-4 w-4" />
            Explore Demo Crossings
          </Button>
        </Link>
      </div>
    </div>
  );
};
