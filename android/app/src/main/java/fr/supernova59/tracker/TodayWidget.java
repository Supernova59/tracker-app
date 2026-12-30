package fr.supernova59.tracker;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.os.Bundle;
import android.widget.RemoteViews;
import androidx.core.content.ContextCompat;
import java.text.NumberFormat;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import org.json.JSONException;
import org.json.JSONObject;

/** Widget : ce qu'il reste à manger aujourd'hui, avec la barre chargée de la journée. */
public class TodayWidget extends AppWidgetProvider {

    private static final String STORE = "widget";
    private static final String DATA = "today";
    private static final String[] MOMENTS = { "breakfast", "lunch", "snack", "dinner" };
    private static final int[] COLORS = { R.color.plate_yellow, R.color.plate_red, R.color.plate_green, R.color.plate_blue };

    static void save(Context context, JSONObject data) {
        context.getSharedPreferences(STORE, Context.MODE_PRIVATE).edit().putString(DATA, data.toString()).apply();
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        draw(context, manager, manager.getAppWidgetIds(new ComponentName(context, TodayWidget.class)));
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        draw(context, manager, ids);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager, int id, Bundle options) {
        draw(context, manager, new int[] { id });
    }

    private static PendingIntent open(Context context, String action) {
        Intent intent = new Intent(context, MainActivity.class).setAction(action).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void draw(Context context, AppWidgetManager manager, int[] ids) {
        JSONObject data = new JSONObject();
        try {
            data = new JSONObject(context.getSharedPreferences(STORE, Context.MODE_PRIVATE).getString(DATA, "{}"));
        } catch (JSONException ignored) {
            // Données illisibles : le widget repart de zéro.
        }
        // Passé minuit, la journée recommence même si l'app n'a pas été ouverte.
        boolean fresh = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date()).equals(data.optString("date"));
        JSONObject meals = fresh ? data.optJSONObject("meals") : null;
        double[] calories = new double[MOMENTS.length];
        double total = 0;
        for (int i = 0; i < MOMENTS.length; i++) {
            calories[i] = meals == null ? 0 : meals.optDouble(MOMENTS[i], 0);
            total += calories[i];
        }
        double goal = data.optDouble("goal", 0);
        long left = Math.round(goal - total);
        NumberFormat format = NumberFormat.getIntegerInstance("en".equals(data.optString("lang")) ? Locale.UK : Locale.FRANCE);

        for (int id : ids) {
            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_today);
            views.setTextViewText(R.id.widget_number, goal > 0 ? format.format(Math.abs(left)) : "–");
            views.setTextViewText(R.id.widget_label, data.optString(left >= 0 ? "leftLabel" : "overLabel", context.getString(R.string.widget_left)));
            views.setContentDescription(R.id.widget_tell, data.optString("tellLabel", context.getString(R.string.shortcut_tell)));
            int width = Math.max(180, manager.getAppWidgetOptions(id).getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 260) - 32);
            views.setImageViewBitmap(R.id.widget_bar, barbell(context, width, calories, total, goal, format));
            views.setOnClickPendingIntent(R.id.widget_root, open(context, Intent.ACTION_MAIN));
            views.setOnClickPendingIntent(R.id.widget_tell, open(context, HomePlugin.TELL));
            manager.updateAppWidget(id, views);
        }
    }

    /** La même barre que dans l'app : un disque de couleur par repas. */
    private static Bitmap barbell(Context context, int widthDp, double[] calories, double total, double goal, NumberFormat format) {
        float dp = Math.min(3f, context.getResources().getDisplayMetrics().density);
        float width = widthDp * dp;
        float height = 46 * dp;
        Bitmap bitmap = Bitmap.createBitmap(Math.round(width), Math.round(height), Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bitmap);
        Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        float middle = height / 2;

        paint.setColor(ContextCompat.getColor(context, R.color.widget_track));
        canvas.drawRoundRect(new RectF(0, middle - 4 * dp, width, middle + 4 * dp), 4 * dp, 4 * dp, paint);
        paint.setColor(ContextCompat.getColor(context, R.color.widget_muted));
        canvas.drawRoundRect(new RectF(7 * dp, middle - 13 * dp, 12 * dp, middle + 13 * dp), 2 * dp, 2 * dp, paint);
        paint.setColor(ContextCompat.getColor(context, R.color.widget_ink));
        canvas.drawRoundRect(new RectF(width - 6 * dp, middle - 13 * dp, width, middle + 13 * dp), 2 * dp, 2 * dp, paint);

        float x = 14 * dp;
        float room = width - 22 * dp;
        double full = Math.max(goal, total);
        paint.setTypeface(Typeface.create(Typeface.DEFAULT, Typeface.BOLD));
        paint.setTextSize(13 * dp);
        paint.setTextAlign(Paint.Align.CENTER);
        for (int i = 0; i < calories.length; i++) {
            if (calories[i] <= 0 || full <= 0) continue;
            float size = (float) (calories[i] / full) * room;
            paint.setColor(ContextCompat.getColor(context, COLORS[i]));
            canvas.drawRoundRect(new RectF(x, 0, x + Math.max(3 * dp, size - 2 * dp), height), 5 * dp, 5 * dp, paint);
            String text = format.format(Math.round(calories[i]));
            if (paint.measureText(text) + 10 * dp < size) {
                paint.setColor(ContextCompat.getColor(context, i == 0 ? R.color.plate_dark_text : R.color.plate_text));
                canvas.drawText(text, x + (size - 2 * dp) / 2, middle + 4.6f * dp, paint);
            }
            x += size;
        }
        return bitmap;
    }
}
