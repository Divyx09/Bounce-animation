import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";

const BouncingAnimation = () => {
  const [gridSize] = useState({ width: 15, height: 20 });
  const [scanPosition, setScanPosition] = useState(0);
  const [scanDirection, setScanDirection] = useState(1);
  const [colorPhase, setColorPhase] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed] = useState(130);
  const intervalRef = useRef();
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [scanCount, setScanCount] = useState(0);
  const [screenSize, setScreenSize] = useState({ width: 0, height: 0 });

  // Track screen size for responsive design
  useEffect(() => {
    const updateScreenSize = () => {
      setScreenSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    updateScreenSize();
    window.addEventListener("resize", updateScreenSize);
    return () => window.removeEventListener("resize", updateScreenSize);
  }, []);

  // Calculate responsive grid dimensions
  const getResponsiveGridSize = () => {
    const { width, height } = screenSize;

    if (width < 640) {
      // Mobile
      return {
        containerWidth: Math.min(width - 32, 350),
        containerHeight: Math.min(height - 100, 500),
        padding: "4px",
      };
    } else if (width < 768) {
      // Small tablet
      return {
        containerWidth: Math.min(width - 64, 500),
        containerHeight: Math.min(height - 120, 650),
        padding: "6px",
      };
    } else if (width < 1024) {
      // Tablet
      return {
        containerWidth: Math.min(width - 96, 650),
        containerHeight: Math.min(height - 140, 850),
        padding: "8px",
      };
    } else if (width < 1280) {
      // Laptop
      return {
        containerWidth: Math.min(width - 128, 800),
        containerHeight: Math.min(height - 160, 1000),
        padding: "12px",
      };
    } else {
      // Desktop
      return {
        containerWidth: Math.min(width - 160, 900),
        containerHeight: Math.min(height - 180, 1200),
        padding: "16px",
      };
    }
  };

  // Scanner color schemes - single color with trailing shades
  const colorSchemes = [
    {
      name: "Blue",
      colors: [
        "#0066ff",
        "#1a73ff",
        "#3380ff",
        "#4d8cff",
        "#6699ff",
        "#80b3ff",
      ],
    },
    {
      name: "Purple",
      colors: [
        "#6600ff",
        "#7a1aff",
        "#8d33ff",
        "#a04dff",
        "#b366ff",
        "#c680ff",
      ],
    },
    {
      name: "Pink",
      colors: [
        "#ff0066",
        "#ff1a73",
        "#ff3380",
        "#ff4d8c",
        "#ff6699",
        "#ff80b3",
      ],
    },
    {
      name: "Magenta",
      colors: [
        "#cc00ff",
        "#d11aff",
        "#d633ff",
        "#db4dff",
        "#e066ff",
        "#e680ff",
      ],
    },
    {
      name: "Rose",
      colors: [
        "#ff3399",
        "#ff4da6",
        "#ff66b3",
        "#ff80c0",
        "#ff99cc",
        "#ffb3d9",
      ],
    },
    {
      name: "Violet",
      colors: [
        "#9900cc",
        "#a61ad1",
        "#b333d6",
        "#c04ddb",
        "#cc66e0",
        "#d980e6",
      ],
    },
  ];

  // Color change every 2 scans (bounces)
  const triggerColorChange = (currentScanCount) => {
    if (currentScanCount % 2 === 0) {
      const nextIndex = (colorPhase + 1) % colorSchemes.length;
      console.log(
        `Color Change: ${colorSchemes[colorPhase].name} → ${colorSchemes[nextIndex].name}`
      );

      setIsTransitioning(true);
      setColorPhase(nextIndex);

      setTimeout(() => {
        setIsTransitioning(false);
      }, 1000);
    }
  };

  // Scanner movement with bounce detection
  useEffect(() => {
    if (!isPlaying) return;

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    const interval = setInterval(() => {
      setScanPosition((prev) => {
        const newPosition = prev + scanDirection;

        if (newPosition >= gridSize.width - 1 && scanDirection === 1) {
          const newScanCount = scanCount + 1;
          setScanCount(newScanCount);
          triggerColorChange(newScanCount);
          setScanDirection(-1);
          return gridSize.width - 1;
        } else if (newPosition <= 0 && scanDirection === -1) {
          const newScanCount = scanCount + 1;
          setScanCount(newScanCount);
          triggerColorChange(newScanCount);
          setScanDirection(1);
          return 0;
        }

        return newPosition;
      });
    }, speed);

    intervalRef.current = interval;

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, scanDirection, gridSize.width, scanCount, colorPhase]);

  const getCurrentColorScheme = () => colorSchemes[colorPhase];

  // Calculate scanner color based on position
  const getScannerColor = (x) => {
    let relativePosition;

    if (scanDirection === 1) {
      relativePosition = x - scanPosition;
    } else {
      relativePosition = scanPosition - x;
    }

    const currentColors = getCurrentColorScheme().colors;

    if (relativePosition === 0 || relativePosition === 1)
      return currentColors[0];
    if (relativePosition === -1) return currentColors[1];
    if (relativePosition === -2) return currentColors[2];
    if (relativePosition === -3) return currentColors[3];
    if (relativePosition === -4) return currentColors[4];
    if (relativePosition === -5) return currentColors[5];

    return null;
  };

  // Generate grid cells
  const generateGrid = () => {
    const grid = [];

    for (let y = 0; y < gridSize.height; y++) {
      for (let x = 0; x < gridSize.width; x++) {
        const scannerColor = getScannerColor(x);

        if (scannerColor === null) {
          grid.push(
            <div
              key={`${x}-${y}`}
              className="w-full h-full border border-gray-900"
              style={{
                aspectRatio: "1",
                backgroundColor: "#000000",
                transition: "background-color 0.3s ease",
                minHeight: "8px",
                minWidth: "8px",
              }}
            />
          );
        } else {
          grid.push(
            <div
              key={`${x}-${y}`}
              className="w-full h-full border border-gray-800/30"
              style={{
                aspectRatio: "1",
                backgroundColor: scannerColor,
                transition: isTransitioning
                  ? "background-color 1s ease"
                  : "background-color 0.3s ease",
                boxShadow:
                  getScannerColor(x) === getCurrentColorScheme().colors[0] ||
                  getScannerColor(x) === getCurrentColorScheme().colors[1] ||
                  getScannerColor(x) === getCurrentColorScheme().colors[2]
                    ? `0 0 ${
                        screenSize.width < 640 ? "2px" : "3px"
                      } ${scannerColor}50`
                    : "none",
                minHeight: "8px",
                minWidth: "8px",
              }}
            />
          );
        }
      }
    }
    return grid;
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white p-2 sm:p-4 md:p-6 lg:p-8">
      <AnimatePresence>
        {isTransitioning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed top-2 sm:top-4 left-1/2 transform -translate-x-1/2 z-50"
          ></motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-center items-center w-full h-full">
        <div
          className=" rounded-lg sm:rounded-xl w-full max-w-full"
          style={{ padding: getResponsiveGridSize().padding }}
        >
          <div
            className="grid gap-0.5 sm:gap-1 bg-black mx-auto rounded-md sm:rounded-lg border border-gray-800 w-full h-full"
            style={{
              gridTemplateColumns: `repeat(${gridSize.width}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${gridSize.height}, minmax(0, 1fr))`,
              width: `${getResponsiveGridSize().containerWidth}px`,
              height: `${getResponsiveGridSize().containerHeight}px`,
              padding: "8px",
            }}
          >
            {generateGrid()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BouncingAnimation;
