package com.example.myfirstproject.community;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.myfirstproject.ai.RateLimitedException;

/**
 * 帖子图片上传:登录用户,≤2MB,jpg/png/webp,每小时 10 张。
 * 存储本地 upload.dir(UUID 文件名防枚举);Magic Bytes 文件头校验防伪图;不做 AI 视觉审核(依赖登录/频控/举报兜底)。
 */
@Service
public class ImageUploadService {

    private static final long MAX_SIZE_BYTES = 2L * 1024 * 1024;
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp");
    private static final Set<String> ALLOWED_MIME = Set.of("image/jpeg", "image/png", "image/webp");

    /** Magic Bytes:PNG/JPEG/WebP 文件头特征 */
    private static final byte[] PNG_MAGIC = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A};
    private static final byte[] JPEG_MAGIC = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF};
    private static final byte[] RIFF_MAGIC = {'R', 'I', 'F', 'F'};
    private static final byte[] WEBP_MAGIC = {'W', 'E', 'B', 'P'};
    private static final int HEAD_BYTES = 12;

    private final Path uploadDir;
    private final CommunityRateLimiter rateLimiter;

    public ImageUploadService(@Value("${app.upload-dir:./uploads}") String uploadDir,
            CommunityRateLimiter rateLimiter) {
        this.uploadDir = Path.of(uploadDir).toAbsolutePath().normalize();
        this.rateLimiter = rateLimiter;
    }

    /** 保存图片并返回站内 URL(/uploads/<name>);非法输入抛 IllegalArgumentException */
    public String store(Long userId, MultipartFile file) {
        if (!rateLimiter.tryAcquire("u" + userId, "image", 10)) {
            throw new RateLimitedException("图片上传过于频繁,请稍后再试");
        }
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("图片不能为空");
        }
        if (file.getSize() > MAX_SIZE_BYTES) {
            throw new IllegalArgumentException("图片不能超过 2MB");
        }
        String original = file.getOriginalFilename() == null ? "" : file.getOriginalFilename();
        String extension = original.contains(".")
                ? original.substring(original.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT)
                : "";
        String mime = file.getContentType() == null ? "" : file.getContentType().toLowerCase(Locale.ROOT);
        if (!ALLOWED_EXTENSIONS.contains(extension) || !ALLOWED_MIME.contains(mime)) {
            throw new IllegalArgumentException("仅支持 jpg/png/webp 图片");
        }
        byte[] head;
        try {
            head = readHead(file);
        } catch (IOException e) {
            throw new IllegalStateException("图片读取失败", e);
        }
        if (!hasValidMagicBytes(head)) {
            throw new IllegalArgumentException("图片内容与类型不符");
        }
        String name = UUID.randomUUID().toString().replace("-", "") + "." + extension;
        try {
            Files.createDirectories(uploadDir);
            file.transferTo(uploadDir.resolve(name).toFile());
        } catch (IOException e) {
            throw new IllegalStateException("图片保存失败", e);
        }
        return "/uploads/" + name;
    }

    /** 读取文件头前 12 字节供 Magic Bytes 校验(流式读取,不加载全文件) */
    private byte[] readHead(MultipartFile file) throws IOException {
        byte[] head = new byte[HEAD_BYTES];
        try (InputStream in = file.getInputStream()) {
            int read = in.read(head);
            return read <= 0 ? new byte[0] : Arrays.copyOf(head, read);
        }
    }

    /** 校验文件头是否为受支持图片:PNG 8 字节魔数 / JPEG FF D8 FF / WebP RIFF+WEBP */
    private boolean hasValidMagicBytes(byte[] head) {
        if (startsWith(head, PNG_MAGIC) || startsWith(head, JPEG_MAGIC)) {
            return true;
        }
        return head.length >= HEAD_BYTES && startsWith(head, RIFF_MAGIC) && startsAt(head, WEBP_MAGIC, 8);
    }

    private static boolean startsWith(byte[] data, byte[] magic) {
        return startsAt(data, magic, 0);
    }

    private static boolean startsAt(byte[] data, byte[] magic, int offset) {
        if (data.length < offset + magic.length) {
            return false;
        }
        for (int i = 0; i < magic.length; i++) {
            if (data[offset + i] != magic[i]) {
                return false;
            }
        }
        return true;
    }

    /** 上传目录绝对路径(供静态资源映射) */
    public Path uploadDir() {
        return uploadDir;
    }
}
