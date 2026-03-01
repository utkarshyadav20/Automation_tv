package com.frameworkroku.utils;

import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.File;
import java.util.ArrayList;
import java.util.List;
import javax.imageio.ImageIO;

/**
 * Utility to combine multiple screenshots into a single vertical collage.
 */
public class ImageCollageUtil {

    /**
     * Creates a vertical collage from a list of image paths.
     * @param imagePaths List of absolute paths to images.
     * @param outputFileName Name of the final collage file (without extension).
     * @return Absolute path to the created collage image.
     */
    public static String createVerticalCollage(List<String> imagePaths, String outputFileName) {
        if (imagePaths == null || imagePaths.isEmpty()) return null;

        try {
            List<BufferedImage> images = new ArrayList<>();
            int totalHeight = 0;
            int maxWidth = 0;

            for (String path : imagePaths) {
                File file = new File(path);
                if (!file.exists()) continue;
                
                BufferedImage img = ImageIO.read(file);
                if (img != null) {
                    images.add(img);
                    totalHeight += img.getHeight();
                    maxWidth = Math.max(maxWidth, img.getWidth());
                }
            }

            if (images.isEmpty()) return null;

            // Create combined image
            BufferedImage collage = new BufferedImage(maxWidth, totalHeight, BufferedImage.TYPE_INT_RGB);
            Graphics2D g2d = collage.createGraphics();

            int currentY = 0;
            for (BufferedImage img : images) {
                g2d.drawImage(img, 0, currentY, null);
                currentY += img.getHeight();
            }
            g2d.dispose();

            File outputDir = new File(new File(imagePaths.get(0)).getParent(), "collages");
            if (!outputDir.exists()) outputDir.mkdirs();

            File outputFile = new File(outputDir, outputFileName + ".jpg");
            ImageIO.write(collage, "jpg", outputFile);

            System.out.println("🖼 Collage created: " + outputFile.getAbsolutePath());
            return outputFile.getAbsolutePath();

        } catch (Exception e) {
            System.err.println("Error creating collage: " + e.getMessage());
            return null;
        }
    }
}
