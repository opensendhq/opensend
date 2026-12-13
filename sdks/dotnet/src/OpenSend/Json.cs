using System.Collections;
using System.Globalization;
using System.Numerics;
using System.Text;
using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace OpenSend;

internal static class Json
{
    private const int PlainDigits = 21;
    private const int SmallPower = -6;
    private const int DepthMax = 512;
    private const string MomentFormat = "yyyy-MM-dd'T'HH:mm:ss.fff'Z'";
    private const string TooDeep = "The input is nested too deep to send.";

    private static readonly JsonWriterOptions Written = new()
    {
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
        SkipValidation = true,
        MaxDepth = DepthMax + 2,
    };

    private static readonly JsonDocumentOptions Read = new() { MaxDepth = DepthMax };

    internal static string Write(object? value)
    {
        using var buffer = new MemoryStream();
        using (var writer = new Utf8JsonWriter(buffer, Written))
        {
            WriteValue(writer, value, 0);
        }

        return Encoding.UTF8.GetString(buffer.GetBuffer(), 0, (int)buffer.Length);
    }

    internal static JsonNode? Parse(string text) => JsonNode.Parse(text, null, Read);

    internal static string Moment(DateTimeOffset time) =>
        time.ToUniversalTime().ToString(MomentFormat, CultureInfo.InvariantCulture);

    internal static DateTimeOffset? MomentOf(object? value) => value switch
    {
        DateTimeOffset time => time,
        DateTime time => time.Kind == DateTimeKind.Unspecified
            ? new DateTimeOffset(DateTime.SpecifyKind(time, DateTimeKind.Utc))
            : new DateTimeOffset(time),
        _ => null,
    };

    internal static bool Whole(object? value) =>
        value is int or long or short or sbyte or byte or ushort or uint or ulong or BigInteger;

    internal static string NumberText(double value)
    {
        if (double.IsNaN(value))
        {
            return "NaN";
        }

        if (double.IsInfinity(value))
        {
            return value > 0 ? "Infinity" : "-Infinity";
        }

        if (value == 0)
        {
            return "0";
        }

        var text = Math.Abs(value).ToString("R", CultureInfo.InvariantCulture);
        var mark = text.IndexOf('E');
        var mantissa = mark < 0 ? text : text[..mark];
        var exponent = mark < 0 ? 0 : int.Parse(text[(mark + 1)..], NumberStyles.AllowLeadingSign, CultureInfo.InvariantCulture);
        var point = mantissa.IndexOf('.');
        var whole = point < 0 ? mantissa : mantissa[..point];
        var raw = point < 0 ? whole : whole + mantissa[(point + 1)..];
        var significant = raw.TrimStart('0');
        var power = whole.Length + exponent - (raw.Length - significant.Length);
        var digits = significant.TrimEnd('0');

        return (value < 0 ? "-" : string.Empty) + Positioned(digits, power);
    }

    private static string Positioned(string digits, int power)
    {
        var size = digits.Length;
        if (size <= power && power <= PlainDigits)
        {
            return digits + new string('0', power - size);
        }

        if (power > 0 && power <= PlainDigits)
        {
            return digits[..power] + "." + digits[power..];
        }

        if (power > SmallPower && power <= 0)
        {
            return "0." + new string('0', -power) + digits;
        }

        var head = size == 1 ? digits : digits[..1] + "." + digits[1..];

        return head + "e" + (power > 0 ? "+" : "-") + Math.Abs(power - 1).ToString(CultureInfo.InvariantCulture);
    }

    private static void WriteValue(Utf8JsonWriter writer, object? value, int depth)
    {
        if (depth > DepthMax)
        {
            throw new ArgumentException(TooDeep);
        }

        var moment = MomentOf(value);
        switch (value)
        {
            case null:
                writer.WriteNullValue();
                break;
            case string text:
                writer.WriteStringValue(text);
                break;
            case bool flag:
                writer.WriteBooleanValue(flag);
                break;
            case JsonNode node:
                node.WriteTo(writer);
                break;
            case JsonElement element:
                element.WriteTo(writer);
                break;
            case byte[] bytes:
                writer.WriteBase64StringValue(bytes);
                break;
            case double number:
                WriteDouble(writer, number);
                break;
            case float number:
                WriteDouble(writer, number);
                break;
            case decimal number:
                writer.WriteNumberValue(number);
                break;
            case BigInteger number:
                writer.WriteRawValue(number.ToString(CultureInfo.InvariantCulture), true);
                break;
            case ulong number:
                writer.WriteNumberValue(number);
                break;
            case IConvertible number when Whole(value):
                writer.WriteNumberValue(number.ToInt64(CultureInfo.InvariantCulture));
                break;
            case IEnumerable<KeyValuePair<string, object?>> pairs:
                writer.WriteStartObject();
                foreach (var pair in pairs)
                {
                    writer.WritePropertyName(pair.Key);
                    WriteValue(writer, pair.Value, depth + 1);
                }

                writer.WriteEndObject();
                break;
            case IDictionary map:
                writer.WriteStartObject();
                foreach (DictionaryEntry entry in map)
                {
                    writer.WritePropertyName(Convert.ToString(entry.Key, CultureInfo.InvariantCulture) ?? string.Empty);
                    WriteValue(writer, entry.Value, depth + 1);
                }

                writer.WriteEndObject();
                break;
            case IEnumerable items:
                writer.WriteStartArray();
                foreach (var item in items)
                {
                    WriteValue(writer, item, depth + 1);
                }

                writer.WriteEndArray();
                break;
            default:
                writer.WriteStringValue(
                    moment is null ? Convert.ToString(value, CultureInfo.InvariantCulture) : Moment(moment.Value));
                break;
        }
    }

    private static void WriteDouble(Utf8JsonWriter writer, double number)
    {
        if (double.IsNaN(number) || double.IsInfinity(number))
        {
            writer.WriteNullValue();
            return;
        }

        writer.WriteRawValue(NumberText(number), true);
    }
}
