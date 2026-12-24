package uk.co.mahemishra.mela;

import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;

/** Hands this app's own APK to WhatsApp, Quick Share and so on. Nothing else can be read through it. */
public final class ApkProvider extends ContentProvider {
    static final String NAME = "MastiMela.apk", MIME = "application/vnd.android.package-archive";
    private File apk() { return new File(getContext().getApplicationInfo().sourceDir); }
    public boolean onCreate() { return true; }
    public String getType(Uri u) { return MIME; }
    public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
        if (p == null) p = new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor c = new MatrixCursor(p, 1); Object[] r = new Object[p.length];
        for (int i = 0; i < p.length; i++) r[i] = OpenableColumns.DISPLAY_NAME.equals(p[i]) ? NAME : OpenableColumns.SIZE.equals(p[i]) ? (Object) apk().length() : null;
        c.addRow(r); return c;
    }
    public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException { if (!"r".equals(mode)) throw new FileNotFoundException(); return ParcelFileDescriptor.open(apk(), ParcelFileDescriptor.MODE_READ_ONLY); }
    public Uri insert(Uri u, ContentValues v) { return null; }
    public int delete(Uri u, String s, String[] a) { return 0; }
    public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
