import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";

export const HoverEffect = ({
  items,
  className,
}: {
  items: {
    title: string;
    description: string;
    link: string;
    customComponent?: React.ComponentType;
  }[];
  className?: string;
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <div
      className={cn(
        "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 py-10",
        className
      )}
    >
      {items.map((item, idx) => (
        <Link
          href={item?.link}
          key={item?.link}
          className="relative group block p-2 h-full w-full"
          onMouseEnter={() => setHoveredIndex(idx)}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <AnimatePresence>
            {hoveredIndex === idx && (
              <motion.span
                className="absolute inset-0 h-full w-full bg-gradient-to-br from-tpBlue/40 to-tpBlue/20 block rounded-2xl shadow-lg"
                layoutId="hoverBackground"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  transition: { duration: 0.2 },
                }}
                exit={{
                  opacity: 0,
                  scale: 0.9,
                  transition: { duration: 0.2, delay: 0.1 },
                }}
              />
            )}
          </AnimatePresence>
          <Card hovering={hoveredIndex === idx}>
            <CardTitle>{item.title}</CardTitle>
            {item.customComponent ? (
              <div className="mt-4">
                {item.customComponent && <item.customComponent />}
              </div>
            ) : (
              <CardDescription>{item.description}</CardDescription>
            )}
          </Card>
        </Link>
      ))}
    </div>
  );
};

export const Card = ({
  className,
  children,
  hovering = false,
}: {
  className?: string;
  children: React.ReactNode;
  hovering?: boolean;
}) => {
  return (
    <motion.div
      initial={{ scale: 1 }}
      animate={{
        scale: hovering ? 1.02 : 1,
        transition: { duration: 0.2 },
      }}
      className={cn(
        "rounded-2xl h-full w-full p-4 overflow-hidden bg-white border border-gray-200 dark:border-gray-800 group-hover:border-tpBlue/50 dark:group-hover:border-tpBlue/50 relative z-20 transition-colors duration-300 shadow-sm group-hover:shadow-md",
        hovering ? "translate-y-[-5px] shadow-lg shadow-tpBlue/20" : "",
        className
      )}
    >
      <div className="relative z-50">
        <div className="p-4 relative">{children}</div>
      </div>
    </motion.div>
  );
};
export const CardTitle = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  return (
    <h4
      className={cn(
        "text-tpBlue font-bold tracking-wide mt-2 text-xl group-hover:text-tpBlue/90 pr-20",
        className
      )}
    >
      {children}
    </h4>
  );
};
export const CardDescription = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  return (
    <p
      className={cn(
        "mt-4 text-gray-600 dark:text-gray-400 tracking-wide leading-relaxed text-sm whitespace-pre-line",
        className
      )}
    >
      {children}
    </p>
  );
};
